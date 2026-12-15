-- GlazeDojo schema. Run with `supabase db push` or paste into the Supabase SQL editor.

create table if not exists public.glazes (
  id          text primary key,
  title       text not null check (char_length(title) between 1 and 80),
  author      text not null default 'potter',
  kind        text not null default 'piece' check (kind in ('piece', 'test tile')),
  layers      jsonb not null,                -- [{ brand, name, coats }], bottom coat first
  clay_body   text not null,
  cone        text not null check (cone in ('06', '04', '5', '6', '10')),
  atmosphere  text not null default 'Oxidation' check (atmosphere in ('Oxidation', 'Reduction')),
  modifiers   text[] not null default '{}',
  colors      text[] not null default '{}',
  notes       text not null default '',
  photo_url   text,
  palette     jsonb not null,                -- colours for the illustrated preview
  seed_votes  integer not null default 0,    -- starting votes for sample data
  created_at  timestamptz not null default now()
);

create index if not exists glazes_created_at_idx on public.glazes (created_at desc);
create index if not exists glazes_modifiers_idx on public.glazes using gin (modifiers);
create index if not exists glazes_colors_idx on public.glazes using gin (colors);

create table if not exists public.votes (
  glaze_id   text not null references public.glazes (id) on delete cascade,
  voter_id   uuid not null,
  created_at timestamptz not null default now(),
  primary key (glaze_id, voter_id)
);

-- The app talks to Supabase from the server with the service role key, so lock tables to everyone else.
alter table public.glazes enable row level security;
alter table public.votes enable row level security;
create policy "anyone can read glazes" on public.glazes for select using (true);

-- Public bucket for fired-piece photos.
insert into storage.buckets (id, name, public) values ('glaze-photos', 'glaze-photos', true)
on conflict (id) do nothing;
