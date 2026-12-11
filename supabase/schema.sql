-- ZEDALIT global leaderboard schema
-- Run this in Supabase SQL Editor. Never put a service_role key in the browser.

create table if not exists public.players (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 2 and 16),
  crystals bigint not null default 0 check (crystals >= 0),
  level integer not null default 1 check (level >= 1),
  rebirths integer not null default 0 check (rebirths >= 0),
  updated_at timestamptz not null default now()
);

alter table public.players enable row level security;

drop policy if exists "Leaderboard is publicly readable" on public.players;
create policy "Leaderboard is publicly readable"
  on public.players for select using (true);

drop policy if exists "Players can create their own score" on public.players;
create policy "Players can create their own score"
  on public.players for insert to authenticated
  with check (
    auth.uid() = user_id
    and coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false) = false
  );

drop policy if exists "Players can update their own score" on public.players;
create policy "Players can update their own score"
  on public.players for update to authenticated
  using (
    auth.uid() = user_id
    and coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false) = false
  )
  with check (
    auth.uid() = user_id
    and coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false) = false
  );

grant select on public.players to anon, authenticated;
grant insert, update on public.players to authenticated;

-- Useful indexes for the three ranking tabs
create index if not exists players_crystals_rank on public.players (crystals desc);
create index if not exists players_level_rank on public.players (level desc);
create index if not exists players_rebirths_rank on public.players (rebirths desc);
