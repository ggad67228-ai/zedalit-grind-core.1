-- ZEDALIT: cloud saves, seasonal leaderboard, daily rewards and promo codes.
-- Run once in Supabase Dashboard -> SQL Editor if the connected database tool is unavailable.

create table if not exists public.player_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  save_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.player_saves enable row level security;
drop policy if exists "Players read own cloud save" on public.player_saves;
create policy "Players read own cloud save" on public.player_saves for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Players insert own cloud save" on public.player_saves;
create policy "Players insert own cloud save" on public.player_saves for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Players update own cloud save" on public.player_saves;
create policy "Players update own cloud save" on public.player_saves for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update on public.player_saves to authenticated;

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
create policy "Season leaderboard is public" on public.season_scores for select to anon, authenticated using (true);
drop policy if exists "Players publish own season score" on public.season_scores;
create policy "Players publish own season score" on public.season_scores for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Players update own season score" on public.season_scores;
create policy "Players update own season score" on public.season_scores for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select on public.season_scores to anon, authenticated;
grant insert, update on public.season_scores to authenticated;
create index if not exists season_scores_rank_idx on public.season_scores (season_key, crystals desc);

create table if not exists public.promo_codes (
  code text primary key,
  reward bigint not null check (reward > 0),
  max_redemptions integer,
  expires_at timestamptz,
  active boolean not null default true
);
create table if not exists public.promo_redemptions (
  user_id uuid not null references auth.users(id) on delete cascade,
  code text not null references public.promo_codes(code),
  redeemed_at timestamptz not null default now(),
  primary key (user_id, code)
);
alter table public.promo_codes enable row level security;
alter table public.promo_redemptions enable row level security;
revoke all on public.promo_codes from anon, authenticated;
revoke all on public.promo_redemptions from anon, authenticated;
insert into public.promo_codes(code, reward, max_redemptions, expires_at, active)
values ('ZEDALIT1000', 1000, 10000, '2027-12-31T23:59:59Z', true)
on conflict (code) do nothing;

create or replace function public.redeem_promo_code(p_code text)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_code text := upper(trim(coalesce(p_code, '')));
  v_reward bigint;
  v_max integer;
  v_expiry timestamptz;
  v_active boolean;
  v_count integer;
begin
  if v_user is null then raise exception 'Нужно войти в аккаунт.'; end if;
  if v_code = '' or length(v_code) > 40 then raise exception 'Промокод не найден.'; end if;
  select reward, max_redemptions, expires_at, active
    into v_reward, v_max, v_expiry, v_active
    from public.promo_codes where code = v_code for update;
  if not found or not v_active or (v_expiry is not null and v_expiry <= now()) then
    raise exception 'Промокод недействителен или срок истёк.';
  end if;
  if exists (select 1 from public.promo_redemptions where user_id = v_user and code = v_code) then
    raise exception 'Этот промокод уже использован.';
  end if;
  if v_max is not null then
    select count(*) into v_count from public.promo_redemptions where code = v_code;
    if v_count >= v_max then raise exception 'Лимит активаций промокода исчерпан.'; end if;
  end if;
  insert into public.promo_redemptions(user_id, code) values (v_user, v_code);
  insert into public.players(user_id, nickname, crystals, level, rebirths, updated_at)
  values (v_user, 'Player', v_reward, 1, 0, now())
  on conflict (user_id) do update
    set crystals = public.players.crystals + excluded.crystals,
        updated_at = now();
  return v_reward;
end;
$$;
revoke execute on function public.redeem_promo_code(text) from public, anon;
grant execute on function public.redeem_promo_code(text) to authenticated;

create table if not exists public.daily_task_claims (
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id text not null,
  claim_date date not null,
  reward bigint not null,
  claimed_at timestamptz not null default now(),
  primary key (user_id, task_id, claim_date)
);
alter table public.daily_task_claims enable row level security;
revoke all on public.daily_task_claims from anon, authenticated;

create or replace function public.claim_daily_task(p_task_id text)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_reward bigint;
begin
  if v_user is null then raise exception 'Нужно войти в аккаунт.'; end if;
  v_reward := case p_task_id
    when 'clicks_25' then 100
    when 'earn_500' then 250
    when 'buy_1' then 150
    else null end;
  if v_reward is null then raise exception 'Задание не найдено.'; end if;
  insert into public.daily_task_claims(user_id, task_id, claim_date, reward)
  values (v_user, p_task_id, (now() at time zone 'utc')::date, v_reward);
  insert into public.players(user_id, nickname, crystals, level, rebirths, updated_at)
  values (v_user, 'Player', v_reward, 1, 0, now())
  on conflict (user_id) do update
    set crystals = public.players.crystals + excluded.crystals,
        updated_at = now();
  return v_reward;
exception
  when unique_violation then
    raise exception 'Это задание уже получено сегодня.';
end;
$$;
revoke execute on function public.claim_daily_task(text) from public, anon;
grant execute on function public.claim_daily_task(text) to authenticated;
