-- Realtime is limited to user-visible event streams. RLS still filters rows.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='notifications'
  ) then alter publication supabase_realtime add table public.notifications; end if;
  if not exists (
    select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='support_messages'
  ) then alter publication supabase_realtime add table public.support_messages; end if;
end $$;
