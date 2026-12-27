-- Other clays mixed, marbled or layered with clay_body in the same piece. Empty for single-clay posts.
alter table public.glazes add column if not exists extra_clays text[] not null default '{}';
