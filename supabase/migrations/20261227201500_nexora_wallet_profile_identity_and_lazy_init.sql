-- Ensure auth identities have profiles and wallets; only the Nexora owner gets the 10,000 initial credits.
create or replace function nexora_private.ensure_wallet_for_user(p_user_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_initial_balance bigint := case when p_user_id = 'c22224fa-c802-4758-8485-250e0f6611a4'::uuid then 10000 else 0 end; inserted_user uuid;
begin
  insert into public.nexora_wallets(user_id,balance) values(p_user_id,v_initial_balance)
  on conflict(user_id) do nothing returning user_id into inserted_user;
  if inserted_user is not null and v_initial_balance>0 then
    insert into public.nexora_gift_transfers(sender_id,recipient_id,gift_code,gift_name,coin_amount,idempotency_key)
    values(null,p_user_id,'credito-inicial','Crédito inicial Nexora',10000,'initial-credit:'||p_user_id::text) on conflict do nothing;
  end if;
end; $$;

create or replace function nexora_private.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_username text; v_display_name text;
begin
  v_username:=lower(regexp_replace(coalesce(new.raw_user_meta_data->>'username',''),'[^a-zA-Z0-9_.]','','g'));
  v_display_name:=left(coalesce(nullif(new.raw_user_meta_data->>'display_name',''),nullif(new.raw_user_meta_data->>'name',''),'Pessoa Nexora'),80);
  if length(v_username)<3 then v_username:='nexora_'||replace(left(new.id::text,8),'-',''); end if;
  if exists(select 1 from public.profiles p where p.username=v_username and p.id<>new.id) then
    v_username:=left(v_username,21)||'_'||replace(left(new.id::text,8),'-','');
  end if;
  insert into public.profiles(id,username,display_name) values(new.id,v_username,v_display_name) on conflict(id) do nothing;
  perform nexora_private.ensure_wallet_for_user(new.id);
  return new;
end; $$;
drop trigger if exists nexora_wallet_on_auth_user_created on auth.users;
create trigger nexora_wallet_on_auth_user_created after insert on auth.users for each row execute function nexora_private.handle_new_auth_user();

do $$ declare u record; v_username text; begin
 for u in select au.id,au.raw_user_meta_data from auth.users au where not exists(select 1 from public.profiles p where p.id=au.id) loop
  v_username:=lower(regexp_replace(coalesce(u.raw_user_meta_data->>'username',''),'[^a-zA-Z0-9_.]','','g'));
  if length(v_username)<3 or exists(select 1 from public.profiles p where p.username=v_username) then v_username:='nexora_'||replace(left(u.id::text,8),'-',''); end if;
  insert into public.profiles(id,username,display_name) values(u.id,v_username,left(coalesce(nullif(u.raw_user_meta_data->>'display_name',''),nullif(u.raw_user_meta_data->>'name',''),'Pessoa Nexora'),80)) on conflict(id) do nothing;
 end loop;
end $$;
select nexora_private.ensure_wallet_for_user(id) from auth.users;

create or replace function public.nexora_get_wallet_balance()
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_user uuid:=auth.uid(); v_balance bigint;
begin
 if v_user is null then raise exception 'Faça login para acessar a carteira.' using errcode='28000'; end if;
 perform nexora_private.ensure_wallet_for_user(v_user);
 select balance into v_balance from public.nexora_wallets where user_id=v_user;
 return v_balance;
end; $$;
revoke all on function public.nexora_get_wallet_balance() from public,anon;
grant execute on function public.nexora_get_wallet_balance() to authenticated;
revoke all on function nexora_private.ensure_wallet_for_user(uuid) from public,anon,authenticated;
revoke all on function nexora_private.handle_new_auth_user() from public,anon,authenticated;
