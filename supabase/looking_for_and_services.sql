-- Looking For + Service Providers tabs. Run in the Supabase SQL editor.

create table if not exists public.looking_for_listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_name text not null,
  is_crafted boolean not null default false,
  has_materials boolean,
  materials_needed text,
  offer_pk numeric,
  offer_usd numeric,
  notes text,
  seller_contact text not null,
  discord_handle text,
  discord_id text,
  status text not null default 'active' check (status in ('active', 'fulfilled')),
  created_at timestamptz not null default now(),
  fulfilled_at timestamptz
);

create table if not exists public.service_listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider_name text not null,
  disciplines text[] not null default '{}',
  terms text,
  description text not null,
  contact_method text not null,
  discord_handle text,
  discord_id text,
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now()
);

create index if not exists looking_for_listings_status_idx on public.looking_for_listings (status, created_at desc);
create index if not exists service_listings_status_idx on public.service_listings (status, created_at desc);

alter table public.looking_for_listings enable row level security;
alter table public.service_listings enable row level security;

create policy "looking_for_select_all" on public.looking_for_listings for select using (true);
create policy "looking_for_insert_own" on public.looking_for_listings for insert to authenticated with check (auth.uid() = user_id);
create policy "looking_for_update_own" on public.looking_for_listings for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "looking_for_delete_own" on public.looking_for_listings for delete to authenticated using (auth.uid() = user_id);

create policy "service_select_all" on public.service_listings for select using (true);
create policy "service_insert_own" on public.service_listings for insert to authenticated with check (auth.uid() = user_id);
create policy "service_update_own" on public.service_listings for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "service_delete_own" on public.service_listings for delete to authenticated using (auth.uid() = user_id);
