-- Nexora wallet and internal gift transfers. Internal credits have no cash value.
create schema if not exists nexora_private;
revoke all on schema nexora_private from public,anon,authenticated;

create table if not exists public.nexora_wallets(
 user_id uuid primary key references auth.users(id) on delete cascade,
 balance bigint not null default 10000 check(balance>=0),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.nexora_wallets enable row level security;
drop policy if exists "Users can view their own Nexora wallet" on public.nexora_wallets;
create policy "Users can view their own Nexora wallet" on public.nexora_wallets for select to authenticated using((select auth.uid())=user_id);
grant select on public.nexora_wallets to authenticated;

create table if not exists public.nexora_gifts(
 code text primary key,name text not null,coin_cost integer not null check(coin_cost>0),
 visual_key text not null,active boolean not null default true,sort_order integer not null default 0
);
alter table public.nexora_gifts enable row level security;
drop policy if exists "Active Nexora gifts are viewable" on public.nexora_gifts;
create policy "Active Nexora gifts are viewable" on public.nexora_gifts for select to authenticated using(active);
grant select on public.nexora_gifts to authenticated;

insert into public.nexora_gifts(code,name,coin_cost,visual_key,sort_order) values
('credito-inicial','Crédito inicial Nexora',10000,'credito-inicial',0),
('rosa','Rosa',10,'rosa',10),('coracao-prisma','Coração Prisma',15,'coracao-prisma',20),
('borboleta-aurora','Borboleta Aurora',20,'borboleta-aurora',30),('trofeu-nexora','Troféu Nexora',30,'trofeu-nexora',40),
('estrela-cadente','Estrela Cadente',50,'estrela-cadente',50),('orquidea-rara','Orquídea Rara',70,'orquidea-rara',60),
('diamante-estelar','Diamante Estelar',100,'diamante-estelar',70),('cegonha-da-sorte','Cegonha da Sorte',150,'cegonha-da-sorte',80),
('pomba-da-paz','Pomba da Paz',300,'pomba-da-paz',90),('universo','Universo',500,'universo',100)
on conflict(code) do update set name=excluded.name,coin_cost=excluded.coin_cost,visual_key=excluded.visual_key,sort_order=excluded.sort_order;

create table if not exists public.nexora_gift_transfers(
 id uuid primary key default gen_random_uuid(),
 sender_id uuid references auth.users(id) on delete set null,
 recipient_id uuid not null references auth.users(id) on delete cascade,
 gift_code text not null references public.nexora_gifts(code),
 gift_name text not null,coin_amount integer not null check(coin_amount>0),
 idempotency_key text not null,created_at timestamptz not null default now(),
 constraint nexora_gift_transfers_sender_idempotency_unique unique(sender_id,idempotency_key)
);
alter table public.nexora_gift_transfers enable row level security;
drop policy if exists "Users can view gift transfers involving them" on public.nexora_gift_transfers;
create policy "Users can view gift transfers involving them" on public.nexora_gift_transfers for select to authenticated
using((select auth.uid())=sender_id or (select auth.uid())=recipient_id);
grant select on public.nexora_gift_transfers to authenticated;

create or replace function nexora_private.ensure_wallet_for_user(p_user_id uuid)
returns void language plpgsql security definer set search_path='' as $
declare
 v_initial_balance bigint := case when p_user_id='c22224fa-c802-4758-8485-250e0f6611a4'::uuid then 10000 else 0 end;
 inserted_user uuid;
begin
 insert into public.nexora_wallets(user_id,balance) values(p_user_id,v_initial_balance)
 on conflict(user_id) do nothing returning user_id into inserted_user;
 if inserted_user is not null and v_initial_balance>0 then
  insert into public.nexora_gift_transfers(sender_id,recipient_id,gift_code,gift_name,coin_amount,idempotency_key)
  values(null,p_user_id,'credito-inicial','Crédito inicial Nexora',10000,'initial-credit:'||p_user_id::text)
  on conflict do nothing;
 end if;
end; $;

create or replace function public.nexora_send_gift(p_recipient_id uuid,p_gift_code text,p_idempotency_key text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_sender uuid:=auth.uid(); v_gift public.nexora_gifts%rowtype;
 v_existing public.nexora_gift_transfers%rowtype; v_balance bigint; v_transfer public.nexora_gift_transfers%rowtype;
begin
 if v_sender is null then raise exception 'Faça login para enviar presentes.' using errcode='28000'; end if;
 if p_recipient_id is null or p_recipient_id=v_sender then raise exception 'Escolha outra pessoa para receber o presente.' using errcode='22023'; end if;
 if p_idempotency_key is null or length(p_idempotency_key)<12 or length(p_idempotency_key)>100 then raise exception 'Identificador da operação inválido.' using errcode='22023'; end if;
 select * into v_existing from public.nexora_gift_transfers where sender_id=v_sender and idempotency_key=p_idempotency_key;
 if found then select balance into v_balance from public.nexora_wallets where user_id=v_sender; return jsonb_build_object('transfer_id',v_existing.id,'balance',v_balance,'replayed',true); end if;
 select * into v_gift from public.nexora_gifts where code=p_gift_code and active=true;
 if not found or v_gift.code='credito-inicial' then raise exception 'Presente indisponível.' using errcode='22023'; end if;
 perform nexora_private.ensure_wallet_for_user(v_sender);
 perform nexora_private.ensure_wallet_for_user(p_recipient_id);
 perform 1 from public.nexora_wallets where user_id in(v_sender,p_recipient_id) order by user_id for update;
 select balance into v_balance from public.nexora_wallets where user_id=v_sender;
 if v_balance<v_gift.coin_cost then raise exception 'Saldo insuficiente para este presente.' using errcode='22023'; end if;
 update public.nexora_wallets set balance=balance-v_gift.coin_cost,updated_at=now() where user_id=v_sender;
 update public.nexora_wallets set balance=balance+v_gift.coin_cost,updated_at=now() where user_id=p_recipient_id;
 insert into public.nexora_gift_transfers(sender_id,recipient_id,gift_code,gift_name,coin_amount,idempotency_key)
 values(v_sender,p_recipient_id,v_gift.code,v_gift.name,v_gift.coin_cost,p_idempotency_key) returning * into v_transfer;
 select balance into v_balance from public.nexora_wallets where user_id=v_sender;
 return jsonb_build_object('transfer_id',v_transfer.id,'balance',v_balance,'replayed',false);
end; $$;
revoke all on function public.nexora_send_gift(uuid,text,text) from public,anon;
grant execute on function public.nexora_send_gift(uuid,text,text) to authenticated;
revoke all on function nexora_private.ensure_wallet_for_user(uuid) from public,anon,authenticated;
