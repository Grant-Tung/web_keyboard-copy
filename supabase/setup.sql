-- Keyboard shop backend (Supabase)
-- Chạy toàn bộ file này 1 lần trong Supabase Dashboard > SQL Editor.
-- Trước khi chạy bước cuối, tạo tài khoản admin trong Authentication > Users
-- và thay email ở dòng insert admin_users bên dưới bằng email admin thật.

create extension if not exists pgcrypto;

-- Danh sách tài khoản được quyền quản trị. Chỉ user có mặt ở đây mới ghi được dữ liệu.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

-- Mỗi phân loại riêng là một sản phẩm riêng.
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  brand text not null default '',
  category text not null,
  subcategory text not null default '',
  price bigint not null default 0 check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  badge text not null default '',
  line text not null default '',
  description text not null default '',
  specs jsonb not null default '[]'::jsonb,
  images jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Màu là tag của sản phẩm: tên màu + giá riêng + tồn kho riêng.
-- Ảnh dùng chung ở products.images, không upload theo màu.
create table if not exists public.product_colors (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null,
  hex text not null default '#cccccc',
  price bigint not null default 0 check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (product_id, name)
);

create index if not exists products_category_idx on public.products(category, subcategory);
create index if not exists products_sort_idx on public.products(sort_order, created_at);
create index if not exists product_colors_product_idx on public.product_colors(product_id, sort_order);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_touch_updated_at on public.products;
create trigger products_touch_updated_at
before update on public.products
for each row execute function public.touch_updated_at();

alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.product_colors enable row level security;

-- Quyền API tối thiểu. RLS bên dưới mới là lớp quyết định ai đọc/ghi được dòng nào.
revoke all on public.admin_users from anon, authenticated;
revoke all on public.products from anon, authenticated;
revoke all on public.product_colors from anon, authenticated;
grant select on public.admin_users to authenticated;
grant select on public.products, public.product_colors to anon;
grant select, insert, update, delete on public.products, public.product_colors to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "admin reads own admin row" on public.admin_users;
create policy "admin reads own admin row"
on public.admin_users for select to authenticated
using (user_id = auth.uid());

drop policy if exists "public reads published products" on public.products;
create policy "public reads published products"
on public.products for select to anon, authenticated
using (is_published or public.is_admin());

drop policy if exists "admin inserts products" on public.products;
create policy "admin inserts products"
on public.products for insert to authenticated
with check (public.is_admin());

drop policy if exists "admin updates products" on public.products;
create policy "admin updates products"
on public.products for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "admin deletes products" on public.products;
create policy "admin deletes products"
on public.products for delete to authenticated
using (public.is_admin());

drop policy if exists "public reads colors of published products" on public.product_colors;
create policy "public reads colors of published products"
on public.product_colors for select to anon, authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.products p
    where p.id = product_colors.product_id and p.is_published
  )
);

drop policy if exists "admin inserts colors" on public.product_colors;
create policy "admin inserts colors"
on public.product_colors for insert to authenticated
with check (public.is_admin());

drop policy if exists "admin updates colors" on public.product_colors;
create policy "admin updates colors"
on public.product_colors for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "admin deletes colors" on public.product_colors;
create policy "admin deletes colors"
on public.product_colors for delete to authenticated
using (public.is_admin());

-- Ảnh sản phẩm: bucket public để khách xem, chỉ admin upload/xóa.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public reads product images" on storage.objects;
create policy "public reads product images"
on storage.objects for select to anon, authenticated
using (bucket_id = 'product-images');

drop policy if exists "admin uploads product images" on storage.objects;
create policy "admin uploads product images"
on storage.objects for insert to authenticated
with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "admin updates product images" on storage.objects;
create policy "admin updates product images"
on storage.objects for update to authenticated
using (bucket_id = 'product-images' and public.is_admin())
with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "admin deletes product images" on storage.objects;
create policy "admin deletes product images"
on storage.objects for delete to authenticated
using (bucket_id = 'product-images' and public.is_admin());

-- THAY email bên dưới bằng email tài khoản admin bạn đã tạo trong Authentication > Users,
-- rồi chạy lại riêng câu này nếu lần chạy đầu chưa có tài khoản.
insert into public.admin_users (user_id, email)
select id, email from auth.users
where email = 'THAY-EMAIL-ADMIN-CUA-BAN@example.com'
on conflict (user_id) do update set email = excluded.email;
