-- =====================================================================
-- MAISON PRIVÉ — Schema de Supabase para el Panel de Administración
-- Ejecutar en el SQL Editor de tu proyecto Supabase, en este orden.
-- =====================================================================

create extension if not exists "uuid-ossp";

-- =========================================
-- 1. PROFILES (perfiles de administradores)
-- =========================================
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'admin' check (role in ('admin','superadmin','editor')),
  avatar_url text,
  created_at timestamptz default now()
);

-- Crea automáticamente un profile cuando se registra un usuario en Supabase Auth
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- =========================================
-- 2. STORE_CONFIG (fila única - singleton)
-- =========================================
create table store_config (
  id int primary key default 1 check (id = 1),
  store_name text not null default 'Maison Privé',
  logo_url text,
  whatsapp_number text,
  instagram_url text,
  facebook_url text,
  tiktok_url text,
  twitter_url text,
  youtube_url text,
  linkedin_url text,
  meta_pixel_id text,
  primary_color text default '#D4AF37',
  bg_color text default '#0B0B0C',
  updated_at timestamptz default now()
);
insert into store_config (id) values (1);

-- =========================================
-- 3. COUNTRIES
-- =========================================
create table countries (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  iso_code text not null unique,
  flag_emoji text,
  currency_code text not null,
  currency_symbol text default '$',
  is_active boolean default true,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- =========================================
-- 4. PRODUCTS
-- =========================================
create table products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  brand text not null,
  slug text unique not null,
  description text,
  short_description text,
  ml int,
  olfactory_family text[],
  olfactory_notes jsonb,
  base_price numeric(12,2) not null,
  compare_at_price numeric(12,2),
  main_image_url text,
  hover_image_url text,
  is_active boolean default true,
  is_featured boolean default false,
  gender text check (gender in ('masculino','femenino','unisex')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index idx_products_active on products(is_active);
create index idx_products_brand on products(brand);

create table product_images (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid references products(id) on delete cascade,
  image_url text not null,
  sort_order int default 0
);

-- =========================================
-- 5. INVENTORY (stock por país)
-- =========================================
create table inventory (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid references products(id) on delete cascade,
  country_id uuid references countries(id) on delete cascade,
  stock_actual int not null default 0 check (stock_actual >= 0),
  price_override numeric(12,2),
  low_stock_threshold int default 5,
  unique (product_id, country_id)
);

-- =========================================
-- 6. STOCK_MOVEMENTS (auditoría)
-- =========================================
create table stock_movements (
  id uuid primary key default uuid_generate_v4(),
  inventory_id uuid references inventory(id) on delete cascade,
  movement_type text not null check (movement_type in ('entrada','salida','ajuste')),
  quantity int not null,
  reason text,
  created_by uuid references profiles(id),
  created_at timestamptz default now()
);

-- =========================================
-- 7. BANNER_SLIDES (cintillo dinámico)
-- =========================================
create table banner_slides (
  id uuid primary key default uuid_generate_v4(),
  image_url text not null,
  title text,
  subtitle text,
  product_id uuid references products(id),
  external_url text,
  is_active boolean default true,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- =====================================================================
-- FUNCIÓN RPC: registro transaccional y auditado de movimientos de stock
-- El frontend SIEMPRE debe llamar esta función en vez de hacer
-- update directo sobre `inventory`, para no perder trazabilidad.
-- =====================================================================
create or replace function register_stock_movement(
  p_inventory_id uuid,
  p_type text,
  p_quantity int,
  p_reason text
) returns void
language plpgsql
security definer
as $$
begin
  if p_type = 'entrada' then
    update inventory set stock_actual = stock_actual + p_quantity where id = p_inventory_id;
  elsif p_type = 'salida' then
    update inventory set stock_actual = stock_actual - p_quantity where id = p_inventory_id;
    if (select stock_actual from inventory where id = p_inventory_id) < 0 then
      raise exception 'Stock insuficiente para completar la salida';
    end if;
  elsif p_type = 'ajuste' then
    update inventory set stock_actual = p_quantity where id = p_inventory_id;
  else
    raise exception 'Tipo de movimiento inválido: %', p_type;
  end if;

  insert into stock_movements (inventory_id, movement_type, quantity, reason, created_by)
  values (p_inventory_id, p_type, p_quantity, p_reason, auth.uid());
end;
$$;

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================
alter table profiles enable row level security;
alter table store_config enable row level security;
alter table countries enable row level security;
alter table products enable row level security;
alter table product_images enable row level security;
alter table inventory enable row level security;
alter table stock_movements enable row level security;
alter table banner_slides enable row level security;

-- Lectura pública (la necesitará también el storefront más adelante)
create policy "public_read_store_config" on store_config for select using (true);
create policy "public_read_countries" on countries for select using (is_active = true);
create policy "public_read_products" on products for select using (is_active = true);
create policy "public_read_product_images" on product_images for select using (true);
create policy "public_read_inventory" on inventory for select using (true);
create policy "public_read_banners" on banner_slides for select using (is_active = true);

-- Escritura y lectura completa solo para administradores autenticados
create policy "admin_all_store_config" on store_config for update using (auth.role() = 'authenticated');
create policy "admin_all_countries" on countries for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin_all_products" on products for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin_all_product_images" on product_images for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin_read_products_inactive" on products for select
  using (auth.role() = 'authenticated');
create policy "admin_all_inventory" on inventory for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin_all_banners" on banner_slides for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin_read_movements" on stock_movements for select
  using (auth.role() = 'authenticated');
create policy "admin_insert_movements" on stock_movements for insert
  with check (auth.role() = 'authenticated');
create policy "self_read_profile" on profiles for select
  using (auth.uid() = id);

-- =====================================================================
-- DATOS INICIALES SUGERIDOS (opcional, puedes editar/eliminar)
-- =====================================================================
insert into countries (name, iso_code, flag_emoji, currency_code, currency_symbol, sort_order) values
  ('Colombia', 'CO', '🇨🇴', 'COP', '$', 1),
  ('Venezuela', 'VE', '🇻🇪', 'VES', 'Bs.', 2);
