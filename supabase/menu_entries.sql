-- Adds day-by-day menus. Run once in the Supabase dashboard:
-- SQL Editor -> New query -> paste -> Run. Safe to re-run.
--
-- `foods` stays the master list (one row per dish). `menu_entries` says which
-- dish is served on which date at which meal, e.g.
--   2026-12-05 | Lunch | grilled-burger | From the Grill
-- Filled by scripts/import-huds-menus.mts from data/huds-menus.json.

create table if not exists public.menu_entries (
  date      date not null,
  meal      text not null,                 -- 'Breakfast' | 'Lunch' | 'Dinner'
  food_id   text not null references public.foods(id) on delete cascade,
  category  text not null,                 -- HUDS section that day (FOOD_CATEGORIES)
  primary key (date, meal, food_id)
);

create index if not exists menu_entries_date_idx on public.menu_entries (date);

-- Same access rules as `foods`: visitors read, the import script writes.
grant select on public.menu_entries to anon, authenticated;
grant select, insert, update, delete on public.menu_entries to service_role;

alter table public.menu_entries enable row level security;

drop policy if exists "Anyone can read menu entries" on public.menu_entries;
create policy "Anyone can read menu entries"
  on public.menu_entries for select
  using (true);
