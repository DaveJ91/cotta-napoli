-- Cotta relational PostgreSQL schema (compatible with Supabase Cloud & self-hosted Postgres/Supabase)
-- Run this in Supabase SQL Editor or via `psql -f supabase/migrations/001_cotta_schema.sql`.

create table if not exists public.pizzerias (
  id text primary key,
  name text not null,
  neighbourhood text not null,
  address text not null,
  napoli_map_spot_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.pizzas (
  id text primary key,
  pizzeria_id text not null references public.pizzerias(id) on delete cascade,
  photo_url text not null,
  style text not null check (style in ('Classic', 'Ruota di Carro', 'Canotto', 'Contemporary')),
  crust_height text not null default 'Medium puff' check (crust_height in ('Thin rim', 'Medium puff', 'Tall canotto')),
  char_level text not null default 'Balanced leopard' check (char_level in ('Light bake', 'Balanced leopard', 'Heavy char')),
  centre_balance text not null default 'Balanced' check (centre_balance in ('Saucy', 'Balanced', 'Cheesy & melty')),
  cheese_look text not null default 'Melted fior di latte' check (cheese_look in ('Melted fior di latte', 'Chunky bufala')),
  bio text not null,
  intent text not null,
  anthem text not null,
  essentials text[] not null default '{}',
  credit text not null default '',
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pizzas_pizzeria on public.pizzas(pizzeria_id);
create index if not exists idx_pizzas_active_order on public.pizzas(active, sort_order);

create table if not exists public.prompts (
  id bigserial primary key,
  pizza_id text not null references public.pizzas(id) on delete cascade,
  label text not null,
  body text not null,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (pizza_id, sort_order)
);

create index if not exists idx_prompts_pizza_active on public.prompts(pizza_id, active, sort_order);

create table if not exists public.quips (
  id bigserial primary key,
  category text not null check (
    category in (
      'fast_swipe',
      'left_streak',
      'right_streak',
      'super_like',
      'blind_on',
      'blind_off',
      'loop',
      'hesitation',
      'oven',
      'report_reason',
      'chat_preview',
      'unmatch',
      'compat_tail',
      'opening_line',
      'reveal_left',
      'reveal_right',
      'reveal_up',
      'gold_copy',
      'report_done',
      'out_of_supers'
    )
  ),
  body text not null,
  sort_order integer not null default 0,
  weight smallint not null default 1 check (weight >= 1),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (category, body)
);

create index if not exists idx_quips_category_active on public.quips(category, active, sort_order);

create table if not exists public.sessions (
  id text primary key,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.swipes (
  session_id text not null references public.sessions(id) on delete cascade,
  user_id text not null check (user_id in ('david', 'ale')),
  pizza_id text not null references public.pizzas(id) on delete cascade,
  decision text not null check (decision in ('left', 'right', 'up')),
  dwell_ms integer not null check (dwell_ms >= 0 and dwell_ms <= 3600000),
  blind_mode boolean not null default true,
  created_at bigint not null,
  updated_at bigint not null,
  primary key (session_id, user_id, pizza_id)
);

create index if not exists idx_swipes_session_user on public.swipes(session_id, user_id);

create table if not exists public.trip_logs (
  session_id text not null references public.sessions(id) on delete cascade,
  pizza_id text not null references public.pizzas(id) on delete cascade,
  eaten boolean not null default true,
  reality_rating smallint check (reality_rating is null or (reality_rating >= 1 and reality_rating <= 10)),
  note text check (note is null or char_length(note) <= 240),
  visited_at bigint not null,
  updated_at bigint not null,
  primary key (session_id, pizza_id)
);

-- Handy relational views for querying cards and ranked matches directly in SQL.
create or replace view public.v_pizza_cards as
select
  p.id,
  p.photo_url,
  pz.id as pizzeria_id,
  pz.name as pizzeria,
  pz.neighbourhood,
  pz.address,
  p.style,
  p.crust_height,
  p.char_level,
  p.centre_balance,
  p.cheese_look,
  p.bio,
  p.intent,
  coalesce(pr.label, 'Looking for') as prompt_label,
  coalesce(pr.body, p.bio) as prompt,
  p.credit,
  p.essentials,
  p.anthem,
  p.sort_order
from public.pizzas p
join public.pizzerias pz on pz.id = p.pizzeria_id
left join lateral (
  select label, body
  from public.prompts
  where pizza_id = p.id and active = true
  order by sort_order asc, id asc
  limit 1
) pr on true
where p.active = true
order by p.sort_order asc;

create or replace view public.v_match_shortlist as
select
  s1.session_id,
  p.id as pizza_id,
  pz.name as pizzeria,
  pz.neighbourhood,
  p.style,
  d.decision as david_decision,
  a.decision as ale_decision,
  case
    when d.decision = 'up' and a.decision = 'up' then 'double'
    when (d.decision in ('right', 'up') and a.decision in ('right', 'up'))
      and (d.decision = 'up' or a.decision = 'up') then 'super'
    when d.decision in ('right', 'up') and a.decision in ('right', 'up') then 'both'
    else 'onesided'
  end as tier,
  t.eaten,
  t.reality_rating,
  t.note as trip_note
from (select distinct session_id, pizza_id from public.swipes) s1
join public.pizzas p on p.id = s1.pizza_id
join public.pizzerias pz on pz.id = p.pizzeria_id
left join public.swipes d on d.session_id = s1.session_id and d.pizza_id = s1.pizza_id and d.user_id = 'david'
left join public.swipes a on a.session_id = s1.session_id and a.pizza_id = s1.pizza_id and a.user_id = 'ale'
left join public.trip_logs t on t.session_id = s1.session_id and t.pizza_id = s1.pizza_id
where d.decision in ('right', 'up') or a.decision in ('right', 'up');

-- Row Level Security (browser anon key gets read-only content + scoped napoli-2027 session writes).
alter table public.pizzerias enable row level security;
alter table public.pizzas enable row level security;
alter table public.prompts enable row level security;
alter table public.quips enable row level security;
alter table public.sessions enable row level security;
alter table public.swipes enable row level security;
alter table public.trip_logs enable row level security;

drop policy if exists "Public read pizzerias" on public.pizzerias;
create policy "Public read pizzerias" on public.pizzerias for select using (true);

drop policy if exists "Public read pizzas" on public.pizzas;
create policy "Public read pizzas" on public.pizzas for select using (active = true);

drop policy if exists "Public read prompts" on public.prompts;
create policy "Public read prompts" on public.prompts for select using (active = true);

drop policy if exists "Public read quips" on public.quips;
create policy "Public read quips" on public.quips for select using (active = true);

drop policy if exists "Public read napoli-2027 session" on public.sessions;
create policy "Public read napoli-2027 session" on public.sessions for select using (id = 'napoli-2027');

drop policy if exists "Napoli-2027 swipes read" on public.swipes;
create policy "Napoli-2027 swipes read" on public.swipes for select using (session_id = 'napoli-2027');

drop policy if exists "Napoli-2027 swipes insert" on public.swipes;
create policy "Napoli-2027 swipes insert" on public.swipes for insert with check (session_id = 'napoli-2027');

drop policy if exists "Napoli-2027 swipes update" on public.swipes;
create policy "Napoli-2027 swipes update" on public.swipes for update using (session_id = 'napoli-2027') with check (session_id = 'napoli-2027');

drop policy if exists "Napoli-2027 swipes delete" on public.swipes;
create policy "Napoli-2027 swipes delete" on public.swipes for delete using (session_id = 'napoli-2027');

drop policy if exists "Napoli-2027 trip_logs read" on public.trip_logs;
create policy "Napoli-2027 trip_logs read" on public.trip_logs for select using (session_id = 'napoli-2027');

drop policy if exists "Napoli-2027 trip_logs insert" on public.trip_logs;
create policy "Napoli-2027 trip_logs insert" on public.trip_logs for insert with check (session_id = 'napoli-2027');

drop policy if exists "Napoli-2027 trip_logs update" on public.trip_logs;
create policy "Napoli-2027 trip_logs update" on public.trip_logs for update using (session_id = 'napoli-2027') with check (session_id = 'napoli-2027');

drop policy if exists "Napoli-2027 trip_logs delete" on public.trip_logs;
create policy "Napoli-2027 trip_logs delete" on public.trip_logs for delete using (session_id = 'napoli-2027');

-- Enable Realtime sync for swipes and trip logs (safe if already added).
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'swipes'
  ) then
    alter publication supabase_realtime add table public.swipes;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'trip_logs'
  ) then
    alter publication supabase_realtime add table public.trip_logs;
  end if;
end
$$;
