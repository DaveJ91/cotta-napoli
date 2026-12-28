-- Verified non-fiction pizzeria history (founding year, owners/lineage, notable true stories)
-- Additive migration on top of 001_cotta_schema.sql and 002_ratings_and_reviews.sql.

alter table public.pizzerias
  add column if not exists founded text,
  add column if not exists owners text,
  add column if not exists history_story text;
