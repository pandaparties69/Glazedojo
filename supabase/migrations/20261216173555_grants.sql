-- Newer Supabase projects don't grant table access to the API roles automatically.
-- The app's server (service role) reads and writes everything; visitors may only read
-- published glazes, which the row level security policy on glazes enforces.
grant select, insert, update, delete on public.glazes, public.votes, public.reports to service_role;
grant select on public.glazes to anon, authenticated;
