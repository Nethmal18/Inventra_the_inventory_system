create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'staff'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role text not null default 'staff' check (role in ('owner', 'manager', 'staff')),
  phone text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories (id) on delete restrict,
  name text not null,
  brand text,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.product_batches (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  batch_code text not null,
  quantity integer not null check (quantity >= 0),
  manufactured_on date,
  expires_on date not null,
  status text not null default 'active' check (status in ('active', 'removed', 'sold_out')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (product_id, batch_code)
);

alter table public.products
  add column if not exists brand text,
  add column if not exists notes text;

alter table public.product_batches
  add column if not exists manufactured_on date;

create table if not exists public.removed_items (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.product_batches (id) on delete cascade,
  removed_quantity integer not null check (removed_quantity > 0),
  removed_on date not null default current_date,
  reason text not null check (reason in ('expired', 'damaged', 'returned', 'other')),
  notes text,
  removed_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.product_batches (id) on delete cascade,
  alert_type text not null check (alert_type in ('14_days', '7_days', '4_days', '1_day')),
  alert_date date not null,
  channel text not null default 'dashboard' check (channel in ('dashboard', 'email', 'sms', 'whatsapp')),
  status text not null default 'pending' check (status in ('pending', 'sent', 'dismissed', 'failed')),
  sent_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  unique (batch_id, alert_type, alert_date, channel)
);

create index if not exists product_batches_expires_on_idx
  on public.product_batches (expires_on);

create index if not exists product_batches_status_idx
  on public.product_batches (status);

create index if not exists alerts_status_idx
  on public.alerts (status);

drop trigger if exists handle_products_updated_at on public.products;
create trigger handle_products_updated_at
before update on public.products
for each row
execute function public.set_updated_at();

drop trigger if exists handle_categories_updated_at on public.categories;
create trigger handle_categories_updated_at
before update on public.categories
for each row
execute function public.set_updated_at();

drop trigger if exists handle_product_batches_updated_at on public.product_batches;
create trigger handle_product_batches_updated_at
before update on public.product_batches
for each row
execute function public.set_updated_at();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

create or replace function public.is_inventory_member()
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
  );
$$;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_batches enable row level security;
alter table public.removed_items enable row level security;
alter table public.alerts enable row level security;

drop policy if exists "Inventory members can view profiles" on public.profiles;
create policy "Inventory members can view profiles"
on public.profiles
for select
to authenticated
using (public.is_inventory_member());

drop policy if exists "Users can manage their own profile" on public.profiles;
create policy "Users can manage their own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "Inventory members can manage categories" on public.categories;
create policy "Inventory members can manage categories"
on public.categories
for all
to authenticated
using (public.is_inventory_member())
with check (public.is_inventory_member());

drop policy if exists "Inventory members can manage products" on public.products;
create policy "Inventory members can manage products"
on public.products
for all
to authenticated
using (public.is_inventory_member())
with check (public.is_inventory_member());

drop policy if exists "Inventory members can manage product batches" on public.product_batches;
create policy "Inventory members can manage product batches"
on public.product_batches
for all
to authenticated
using (public.is_inventory_member())
with check (public.is_inventory_member());

drop policy if exists "Inventory members can manage removed items" on public.removed_items;
create policy "Inventory members can manage removed items"
on public.removed_items
for all
to authenticated
using (public.is_inventory_member())
with check (public.is_inventory_member());

drop policy if exists "Inventory members can manage alerts" on public.alerts;
create policy "Inventory members can manage alerts"
on public.alerts
for all
to authenticated
using (public.is_inventory_member())
with check (public.is_inventory_member());

drop view if exists public.expiring_batches;

create view public.expiring_batches
with (security_invoker = true)
as
select
  pb.id as batch_id,
  p.name as product_name,
  p.brand as product_brand,
  c.name as category_name,
  pb.batch_code,
  pb.quantity,
  pb.manufactured_on,
  pb.expires_on,
  (pb.expires_on - current_date) as days_until_expiry,
  case
    when pb.expires_on is null then 'no_expiry'
    when pb.expires_on < current_date then 'expired'
    when pb.expires_on <= current_date + 7 then 'urgent'
    when pb.expires_on <= current_date + 30 then 'watch'
    else 'healthy'
  end as expiry_status
from public.product_batches pb
join public.products p on p.id = pb.product_id
join public.categories c on c.id = p.category_id
where pb.status = 'active'
  and pb.expires_on is not null;

grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.expiring_batches to authenticated;

insert into public.categories (name, description)
values
  ('Dry Foods', 'Rice, flour, noodles, biscuits, canned goods, and pantry stock.'),
  ('Beverages', 'Soft drinks, milk drinks, tea packets, and bottled water.'),
  ('Educational', 'Pens, pencils, exercise books, craft packs, and school supplies.'),
  ('Electronics', 'Batteries, chargers, small accessories, and personal gadgets.'),
  ('Books', 'Children''s books, exam guides, story books, and religious books.'),
  ('Short Eats', 'Packed snacks, sweets, chewing gum, and fast-moving treats.')
on conflict (name) do update
set description = excluded.description;
