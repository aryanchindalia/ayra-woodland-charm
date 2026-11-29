-- AYRA store: settings, product prices/stock, discount codes, orders and admins.
-- Everyone can read prices and store settings; only signed-in admins can change anything or see orders.

create table public.store_settings (
  id smallint primary key default 1 check (id = 1),
  shipping_fee integer not null default 0 check (shipping_fee >= 0),
  free_shipping_above integer check (free_shipping_above >= 0),
  gst_rate numeric(5, 2) not null default 5 check (gst_rate between 0 and 28),
  legal_name text not null default 'AYRA – The Wooden Studio',
  gstin text not null default '',
  address text not null default '3rd Floor, Ganpati Plaza, Near Ghantaghar, Sardarshahr – 331403, District Churu, Rajasthan',
  email text not null default 'ayrathewoodenstudio@gmail.com',
  phone text not null default '+91 63778 53655',
  updated_at timestamptz not null default now()
);
insert into public.store_settings (id) values (1);

-- One row per catalogue product (names, photos and descriptions live in the website code).
create table public.product_settings (
  product_id text primary key,
  price integer check (price > 0),            -- null = "Price on request"
  stock integer check (stock >= 0),           -- null = made to order / not tracked
  hidden boolean not null default false,
  variant_prices jsonb,                       -- {"small": 349, "large": 449} for products sold in sizes or styles
  updated_at timestamptz not null default now()
);

create table public.coupons (
  code text primary key check (code ~ '^[A-Z0-9_-]{3,20}$'),
  type text not null check (type in ('percent', 'flat')),
  value integer not null check (value > 0),
  min_order integer check (min_order >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (type <> 'percent' or value <= 90)
);
insert into public.coupons (code, type, value, active) values ('WELCOME10', 'percent', 10, true);

create table public.orders (
  id text primary key,
  created_at timestamptz not null default now(),
  lines jsonb not null,
  subtotal integer not null,
  discount integer not null default 0,
  coupon_code text,
  shipping integer not null default 0,
  total integer not null,
  customer jsonb not null,
  company jsonb,
  notes text,
  payment jsonb not null,
  status text not null default 'placed' check (status in ('placed', 'packed', 'shipped', 'delivered', 'cancelled')),
  history jsonb not null default '[]'::jsonb,
  courier text,
  tracking_number text,
  internal_note text
);
create index orders_created_at_idx on public.orders (created_at desc);

-- Who may use the admin. Add a person by inserting their auth user id here.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

alter table public.store_settings enable row level security;
alter table public.product_settings enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.admins enable row level security;

create policy "Anyone can read store settings" on public.store_settings for select to anon, authenticated using (true);
create policy "Admins update store settings" on public.store_settings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Anyone can read product prices" on public.product_settings for select to anon, authenticated using (true);
create policy "Admins add products" on public.product_settings for insert to authenticated with check ((select public.is_admin()));
create policy "Admins update products" on public.product_settings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete products" on public.product_settings for delete to authenticated using ((select public.is_admin()));

create policy "Admins read coupons" on public.coupons for select to authenticated using ((select public.is_admin()));
create policy "Admins add coupons" on public.coupons for insert to authenticated with check ((select public.is_admin()));
create policy "Admins update coupons" on public.coupons for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete coupons" on public.coupons for delete to authenticated using ((select public.is_admin()));

create policy "Admins read orders" on public.orders for select to authenticated using ((select public.is_admin()));
create policy "Admins add orders" on public.orders for insert to authenticated with check ((select public.is_admin()));
create policy "Admins update orders" on public.orders for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete orders" on public.orders for delete to authenticated using ((select public.is_admin()));

create policy "People see their own admin row" on public.admins for select to authenticated using (user_id = (select auth.uid()));

grant select on public.store_settings, public.product_settings to anon, authenticated;
grant update on public.store_settings to authenticated;
grant select, insert, update, delete on public.product_settings, public.coupons, public.orders to authenticated;
grant select on public.admins to authenticated;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
