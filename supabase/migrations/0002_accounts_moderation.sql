-- Accounts, review of new members' posts, and reports.

alter table public.glazes
  add column if not exists author_id     uuid references auth.users (id) on delete set null,
  add column if not exists status        text not null default 'published' check (status in ('published', 'pending', 'hidden', 'rejected')),
  add column if not exists review_reason text;

create index if not exists glazes_status_idx on public.glazes (status, created_at desc);
create index if not exists glazes_author_idx on public.glazes (author_id, status);

-- Votes now belong to signed-in members.
delete from public.votes where voter_id not in (select id from auth.users);
alter table public.votes
  add constraint votes_voter_fk foreign key (voter_id) references auth.users (id) on delete cascade;

create table if not exists public.reports (
  glaze_id    text not null references public.glazes (id) on delete cascade,
  reporter_id uuid not null references auth.users (id) on delete cascade,
  reason      text not null,
  created_at  timestamptz not null default now(),
  primary key (glaze_id, reporter_id)
);
alter table public.reports enable row level security;

-- Only published posts are public. The app's server uses the service role and sees everything.
drop policy if exists "anyone can read glazes" on public.glazes;
create policy "anyone can read published glazes" on public.glazes for select using (status = 'published');
