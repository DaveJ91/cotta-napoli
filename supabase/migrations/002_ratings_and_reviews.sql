-- Ratings, guide honors, and real Google/TripAdvisor reviews for Cotta pizzerias.

create table if not exists public.pizzeria_ratings (
  pizzeria_id text primary key references public.pizzerias(id) on delete cascade,
  google_place_id text,
  google_rating numeric(2,1),
  google_review_count integer,
  google_maps_url text,
  tripadvisor_rating numeric(2,1),
  tripadvisor_review_count integer,
  tripadvisor_rank text,
  tripadvisor_url text,
  top50_pizza text,
  gambero_rosso_spicchi smallint check (gambero_rosso_spicchi is null or (gambero_rosso_spicchi between 1 and 3)),
  michelin_guide boolean not null default false,
  synced_at timestamptz not null default now()
);

create table if not exists public.pizzeria_reviews (
  id bigserial primary key,
  pizzeria_id text not null references public.pizzerias(id) on delete cascade,
  source text not null check (source in ('google', 'tripadvisor')),
  author text not null,
  rating smallint not null check (rating between 1 and 5),
  relative_time text not null default '',
  body text not null,
  sort_order smallint not null default 0,
  synced_at timestamptz not null default now(),
  unique (pizzeria_id, source, author, body)
);

create index if not exists idx_pizzeria_reviews_pizzeria on public.pizzeria_reviews(pizzeria_id, source, sort_order);

alter table public.pizzeria_ratings enable row level security;
alter table public.pizzeria_reviews enable row level security;

drop policy if exists "Public read pizzeria_ratings" on public.pizzeria_ratings;
create policy "Public read pizzeria_ratings" on public.pizzeria_ratings for select using (true);

drop policy if exists "Public read pizzeria_reviews" on public.pizzeria_reviews;
create policy "Public read pizzeria_reviews" on public.pizzeria_reviews for select using (true);
