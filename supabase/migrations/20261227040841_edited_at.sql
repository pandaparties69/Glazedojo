-- When a post was last edited. Empty for posts that never were.
alter table public.glazes add column if not exists edited_at timestamptz;
