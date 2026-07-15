-- Ejecuta este archivo en el SQL Editor de Supabase.
create extension if not exists postgis;

create table if not exists public.places (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  location geography(point, 4326) generated always as (st_setsrid(st_makepoint(longitude, latitude), 4326)::geography) stored,
  created_at timestamptz not null default now()
);
alter table public.places enable row level security;
create policy "Lectura publica de puntos" on public.places for select using (true);
create policy "Insercion publica de puntos" on public.places for insert with check (true);
alter publication supabase_realtime add table public.places;
