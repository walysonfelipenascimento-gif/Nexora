-- Keep wallet balance and transfer history synchronized across Nexora clients.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'nexora_wallets'
  ) then
    alter publication supabase_realtime add table public.nexora_wallets;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'nexora_gift_transfers'
  ) then
    alter publication supabase_realtime add table public.nexora_gift_transfers;
  end if;
end;
$$;
