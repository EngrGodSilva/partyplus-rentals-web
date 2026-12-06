-- PartyPlus Rentals — Supabase `bookings` table schema & permissions
-- Run this complete script in your Supabase SQL Editor to enable cross-device booking sync and tracking.

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  reference_code text not null unique,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  event_date text not null,
  delivery_area text not null,
  equipment_details text not null,
  is_urgent boolean not null default false,
  status text not null default 'Pending Review' check (
    status in ('Pending Review', 'Quoted', 'Confirmed', 'Completed')
  ),
  quoted_price numeric,
  owner_note text
);

create index if not exists bookings_created_at_idx
  on public.bookings (created_at desc);

create index if not exists bookings_reference_code_idx
  on public.bookings (reference_code);

-- Required Postgres table & schema grants for Supabase browser anon/authenticated roles
grant usage on schema public to anon, authenticated;
grant select, insert, update on table public.bookings to anon, authenticated;
grant all on table public.bookings to service_role;

alter table public.bookings enable row level security;

-- Allow website visitors to create new bookings
drop policy if exists "Allow public booking inserts" on public.bookings;
create policy "Allow public booking inserts"
  on public.bookings
  for insert
  to anon, authenticated
  with check (true);

-- Allow booking lookup and dashboard synchronization
drop policy if exists "Allow booking reads" on public.bookings;
create policy "Allow booking reads"
  on public.bookings
  for select
  to anon, authenticated
  using (true);

-- Allow Owner Operations Dashboard status, quote, and delivery note updates
drop policy if exists "Allow booking updates" on public.bookings;
create policy "Allow booking updates"
  on public.bookings
  for update
  to anon, authenticated
  using (true)
  with check (true);
