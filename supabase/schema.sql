-- Run once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- Mirrors the FoodItem type in lib/types.ts (columns are snake_case).

create table if not exists public.foods (
  id             text primary key,               -- kebab-case slug, e.g. 'scrambled-eggs'
  name           text not null,
  meals          text[] not null default '{}',   -- e.g. {'Lunch','Dinner'}
  category       text,                           -- HUDS menu section, e.g. 'Entrees' (FOOD_CATEGORIES in lib/types.ts)
  serving_size   text not null,                  -- human-readable, e.g. '1/4 cup (45g)'
  image_src      text,                           -- path under public/, null = placeholder
  dietary_labels text[] not null default '{}',
  ingredients    text[] not null default '{}',
  allergens      text[] not null default '{}',
  nutrition      jsonb not null                  -- NutritionFacts object, per serving
);

-- Migration for tables created before `category` existed. Safe to re-run.
alter table public.foods add column if not exists category text;

-- Table-level privileges for the Data API roles. Newer Supabase projects don't
-- auto-grant these on new tables, which shows up as "permission denied for
-- table foods". Visitors (publishable key -> anon/authenticated) may only read;
-- the seed script (secret key -> service_role) may write.
grant select on public.foods to anon, authenticated;
grant select, insert, update, delete on public.foods to service_role;

-- The browser talks to Supabase with the publishable key, so row level security
-- is what keeps the table read-only for visitors. Without the select policy,
-- queries succeed but return an empty list.
alter table public.foods enable row level security;

drop policy if exists "Anyone can read foods" on public.foods;
create policy "Anyone can read foods"
  on public.foods for select
  using (true);
