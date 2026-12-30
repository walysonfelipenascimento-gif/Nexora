-- Free gift test mode is restricted to the Nexora test account.
-- It records a real gift transfer with zero coin movement; production RPC is unchanged.
create or replace function public.nexora_send_gift_free_test(
  p_recipient_id uuid,
  p_gift_code text,
  p_quantity integer,
  p_idempotency_key text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_sender uuid := auth.uid();
  v_gift public.nexora_gifts%rowtype;
  v_existing public.nexora_gift_transfers%rowtype;
  v_transfer public.nexora_gift_transfers%rowtype;
  v_balance bigint := 0;
begin
  if v_sender is distinct from 'c22224fa-c802-4758-8485-250e0f6611a4'::uuid then
    raise exception 'O modo de teste gratuito não está habilitado para esta conta.' using errcode = '42501';
  end if;
  if p_recipient_id is null or p_recipient_id = v_sender then
    raise exception 'Escolha outro perfil para receber o presente.' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles where id = p_recipient_id) then
    raise exception 'Perfil destinatário não encontrado.' using errcode = '22023';
  end if;
  if p_quantity is null or p_quantity < 1 or p_quantity > 100 then
    raise exception 'Escolha uma quantidade entre 1 e 100.' using errcode = '22023';
  end if;
  if p_idempotency_key is null or length(p_idempotency_key) < 12 or length(p_idempotency_key) > 100 then
    raise exception 'Identificador da operação inválido.' using errcode = '22023';
  end if;

  select * into v_existing from public.nexora_gift_transfers
  where sender_id = v_sender and idempotency_key = p_idempotency_key;
  if found then
    select coalesce(balance, 0) into v_balance from public.nexora_wallets where user_id = v_sender;
    return jsonb_build_object('transfer_id', v_existing.id, 'balance', coalesce(v_balance, 0), 'quantity', v_existing.quantity, 'replayed', true);
  end if;

  select * into v_gift from public.nexora_gifts where code = p_gift_code and active = true;
  if not found or v_gift.code = 'credito-inicial' then
    raise exception 'Presente indisponível.' using errcode = '22023';
  end if;

  insert into public.nexora_gift_transfers(
    sender_id, recipient_id, gift_code, gift_name, coin_amount, quantity, idempotency_key
  ) values (
    v_sender, p_recipient_id, v_gift.code,
    case when p_quantity > 1 then p_quantity::text || 'x ' || v_gift.name else v_gift.name end,
    0, p_quantity, p_idempotency_key
  ) returning * into v_transfer;

  select coalesce(balance, 0) into v_balance from public.nexora_wallets where user_id = v_sender;
  return jsonb_build_object('transfer_id', v_transfer.id, 'balance', coalesce(v_balance, 0), 'quantity', p_quantity, 'replayed', false);
end;
$function$;

revoke all on function public.nexora_send_gift_free_test(uuid, text, integer, text) from public, anon;
grant execute on function public.nexora_send_gift_free_test(uuid, text, integer, text) to authenticated;
