-- Enum types (like Python Enum classes)
create type public.nutrient_base as enum ('g', 'ml');
create type public.product_source as enum ('off', 'manual', 'crea');
create type public.stock_unit as enum ('package', 'base', 'portion');
create type public.storage_location as enum ('pantry', 'fridge', 'freezer');
create type public.consumption_origin as enum ('app', 'assistant');

-- Keeps updated_at current on every UPDATE
create function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Products: owned by a user; user_id null only for CREA reference data
create table public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid default auth.uid() references auth.users (id) on delete cascade,
  ean text check (ean ~ '^[0-9]{8,14}$'),
  name text not null,
  name_en text,
  brand text,
  base_unit public.nutrient_base not null default 'g',
  -- nutrients per 100 g or 100 ml
  energy_kcal numeric(7,2) not null check (energy_kcal >= 0),
  protein_g numeric(6,2) not null check (protein_g >= 0),
  carbs_g numeric(6,2) not null check (carbs_g >= 0),
  fat_g numeric(6,2) not null check (fat_g >= 0),
  fiber_g numeric(6,2) check (fiber_g >= 0),
  sugars_g numeric(6,2) check (sugars_g >= 0),
  saturated_fat_g numeric(6,2) check (saturated_fat_g >= 0),
  salt_g numeric(6,2) check (salt_g >= 0),
  package_size numeric(8,2) check (package_size > 0),
  source public.product_source not null,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, ean)
);

-- Portion units: "fetta = 28", "pezzo = 9" (amount in the product's base unit)
create table public.portion_units (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  user_id uuid default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  amount numeric(8,2) not null check (amount > 0),
  whole_only boolean not null default true,
  created_at timestamptz not null default now(),
  unique (product_id, name)
);

-- Stock: several rows per product are allowed (open pack + closed packs)
create table public.stock_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  quantity numeric(8,2) not null check (quantity > 0),
  unit public.stock_unit not null,
  portion_unit_id uuid references public.portion_units (id) on delete restrict,
  location public.storage_location not null default 'pantry',
  expires_on date,
  opened boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- a portion unit is required exactly when unit = 'portion'
  check ((unit = 'portion') = (portion_unit_id is not null))
);

-- Consumption log: values are frozen at consumption time
create table public.consumption_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  quantity numeric(8,2) not null check (quantity > 0),
  unit public.stock_unit not null,
  portion_unit_id uuid references public.portion_units (id) on delete set null,
  amount_base numeric(8,2) not null check (amount_base >= 0),
  base_unit public.nutrient_base not null,
  energy_kcal numeric(7,2) not null check (energy_kcal >= 0),
  protein_g numeric(6,2) not null check (protein_g >= 0),
  carbs_g numeric(6,2) not null check (carbs_g >= 0),
  fat_g numeric(6,2) not null check (fat_g >= 0),
  consumed_at timestamptz not null default now(),
  origin public.consumption_origin not null default 'app'
);

create trigger products_set_updated_at before update on public.products
  for each row execute function public.set_updated_at();
create trigger stock_items_set_updated_at before update on public.stock_items
  for each row execute function public.set_updated_at();

-- Indexes on the columns used by RLS policies and joins
create index on public.products (user_id);
create index on public.portion_units (product_id);
create index on public.stock_items (user_id);
create index on public.stock_items (product_id);
create index on public.consumption_log (user_id, consumed_at desc);

-- RLS on, no policies yet: nobody can read or write through the API
alter table public.products enable row level security;
alter table public.portion_units enable row level security;
alter table public.stock_items enable row level security;
alter table public.consumption_log enable row level security;