-- Quantity-aware Nexora gift transfers. Credits remain internal and have no cash value.
alter table public.nexora_gift_transfers
  add column if not exists quantity integer not null default 1
  check (quantity between 1 and 100);

drop function if exists public.nexora_send_gift(uuid,text,text);
drop function if exists public.nexora_send_gift(uuid,text,integer,text);

create function public.nexora_send_gift(
  p_recipient_id uuid,
  p_gift_code text,
  p_quantity integer,
  p_idempotency_key text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sender uuid := auth.uid();
  v_gift public.nexora_gifts%rowtype;
  v_existing public.nexora_gift_transfers%rowtype;
  v_balance bigint;
  v_total bigint;
  v_transfer public.nexora_gift_transfers%rowtype;
begin
  if v_sender is null then
    raise exception 'Faça login para enviar presentes.' using errcode='28000';
  end if;
  if p_recipient_id is null or p_recipient_id = v_sender then
    raise exception 'Escolha outra pessoa para receber o presente.' using errcode='22023';
  end if;
  if p_quantity is null or p_quantity < 1 or p_quantity > 100 then
    raise exception 'Escolha uma quantidade entre 1 e 100.' using errcode='22023';
  end if;
  if p_idempotency_key is null or length(p_idempotency_key) < 12 or length(p_idempotency_key) > 100 then
    raise exception 'Identificador da operação inválido.' using errcode='22023';
  end if;

  select * into v_existing
  from public.nexora_gift_transfers
  where sender_id = v_sender and idempotency_key = p_idempotency_key;

  if found then
    select balance into v_balance from public.nexora_wallets where user_id = v_sender;
    return jsonb_build_object(
      'transfer_id', v_existing.id,
      'balance', v_balance,
      'quantity', v_existing.quantity,
      'replayed', true
    );
  end if;

  select * into v_gift
  from public.nexora_gifts
  where code = p_gift_code and active = true;

  if not found or v_gift.code = 'credito-inicial' then
    raise exception 'Presente indisponível.' using errcode='22023';
  end if;

  v_total := v_gift.coin_cost::bigint * p_quantity;

  perform nexora_private.ensure_wallet_for_user(v_sender);
  perform nexora_private.ensure_wallet_for_user(p_recipient_id);

  perform 1
  from public.nexora_wallets
  where user_id in (v_sender, p_recipient_id)
  order by user_id
  for update;

  select balance into v_balance
  from public.nexora_wallets
  where user_id = v_sender;

  if v_balance < v_total then
    raise exception 'Saldo insuficiente para esta quantidade de presentes.' using errcode='22023';
  end if;

  update public.nexora_wallets
  set balance = balance - v_total, updated_at = now()
  where user_id = v_sender;

  update public.nexora_wallets
  set balance = balance + v_total, updated_at = now()
  where user_id = p_recipient_id;

  insert into public.nexora_gift_transfers(
    sender_id, recipient_id, gift_code, gift_name, coin_amount, quantity, idempotency_key
  )
  values (
    v_sender, p_recipient_id, v_gift.code,
    case when p_quantity > 1 then p_quantity::text || 'x ' || v_gift.name else v_gift.name end,
    v_total::integer, p_quantity, p_idempotency_key
  )
  returning * into v_transfer;

  select balance into v_balance
  from public.nexora_wallets
  where user_id = v_sender;

  return jsonb_build_object(
    'transfer_id', v_transfer.id,
    'balance', v_balance,
    'quantity', p_quantity,
    'replayed', false
  );
end;
$$;

revoke all on function public.nexora_send_gift(uuid,text,integer,text) from public, anon;
grant execute on function public.nexora_send_gift(uuid,text,integer,text) to authenticated;
