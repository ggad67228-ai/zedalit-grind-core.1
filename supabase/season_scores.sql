-- ZEDALIT seasonal leaderboard table
create table if not exists public.season_scores (
  season_key text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 2 and 16),
  crystals bigint not null default 0 check (crystals >= 0),
  level integer not null default 1 check (level >= 1),
  rebirths integer not null default 0 check (rebirths >= 0),
  updated_at timestamptz not null default now(),
  primary key (season_key, user_id)
);
alter table public.season_scores enable row level security;
drop policy if exists "Season leaderboard is public" on public.season_scores;
create policy "Season leaderboard is public"
  on public.season_scores for select to anon, authenticated using (true);
drop policy if exists "Players publish own season score" on public.season_scores;
create policy "Players publish own season score"
  on public.season_scores for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false) = false
    and not private.is_banned((select auth.uid()))
  );
drop policy if exists "Players update own season score" on public.season_scores;
create policy "Players update own season score"
  on public.season_scores for update to authenticated
  using (
    (select auth.uid()) = user_id
    and coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false) = false
    and not private.is_banned((select auth.uid()))
  )
  with check (
    (select auth.uid()) = user_id
    and coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false) = false
    and not private.is_banned((select auth.uid()))
  );
grant select on public.season_scores to anon, authenticated;
grant insert, update on public.season_scores to authenticated;
create index if not exists season_scores_rank_idx on public.season_scores (season_key, crystals desc);
