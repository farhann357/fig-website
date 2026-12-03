-- Run in Supabase SQL Editor. Tables and Storage are the only persistence layer.
create extension if not exists pgcrypto;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  description text not null default '',
  image_url text,
  image_urls text[] not null default '{}',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null check (char_length(name) between 1 and 100),
  description text not null default '',
  image_url text,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  logo_url text,
  hero_image_url text,
  about_image_url text,
  whatsapp_number text not null default '',
  contact_phone text not null default '',
  contact_email text not null default '',
  contact_address text not null default '',
  contact_note text not null default '',
  social_instagram text not null default '',
  social_facebook text not null default '',
  social_tiktok text not null default '',
  social_youtube text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.site_settings add column if not exists about_image_url text;
alter table public.products add column if not exists image_urls text[] not null default '{}';
alter table public.site_settings add column if not exists contact_phone text not null default '';
alter table public.site_settings add column if not exists contact_email text not null default '';
alter table public.site_settings add column if not exists contact_address text not null default '';
alter table public.site_settings add column if not exists contact_note text not null default '';
alter table public.site_settings add column if not exists social_instagram text not null default '';
alter table public.site_settings add column if not exists social_facebook text not null default '';
alter table public.site_settings add column if not exists social_tiktok text not null default '';
alter table public.site_settings add column if not exists social_youtube text not null default '';
insert into public.site_settings(id) values (1) on conflict (id) do nothing;

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.site_settings enable row level security;
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.site_settings to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.site_settings to authenticated;
drop policy if exists "Public can read active categories" on public.categories;
drop policy if exists "Admins manage categories" on public.categories;
drop policy if exists "Public can read active products" on public.products;
drop policy if exists "Admins manage products" on public.products;
drop policy if exists "Public can read site settings" on public.site_settings;
drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Public can read active categories" on public.categories for select using (active or (auth.jwt()->'app_metadata'->>'role') = 'admin');
create policy "Admins manage categories" on public.categories for all using ((auth.jwt()->'app_metadata'->>'role') = 'admin') with check ((auth.jwt()->'app_metadata'->>'role') = 'admin');
create policy "Public can read active products" on public.products for select using (active or (auth.jwt()->'app_metadata'->>'role') = 'admin');
create policy "Admins manage products" on public.products for all using ((auth.jwt()->'app_metadata'->>'role') = 'admin') with check ((auth.jwt()->'app_metadata'->>'role') = 'admin');
create policy "Public can read site settings" on public.site_settings for select using (true);
create policy "Admins manage site settings" on public.site_settings for all using ((auth.jwt()->'app_metadata'->>'role') = 'admin') with check ((auth.jwt()->'app_metadata'->>'role') = 'admin');

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('fig-media','fig-media',true,8388608,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public=true,file_size_limit=8388608,allowed_mime_types=array['image/jpeg','image/png','image/webp','image/gif'];
drop policy if exists "Public can view FIG media" on storage.objects;
drop policy if exists "Admins upload FIG media" on storage.objects;
drop policy if exists "Admins update FIG media" on storage.objects;
drop policy if exists "Admins delete FIG media" on storage.objects;
create policy "Public can view FIG media" on storage.objects for select using (bucket_id='fig-media');
create policy "Admins upload FIG media" on storage.objects for insert with check (bucket_id='fig-media' and (auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Admins update FIG media" on storage.objects for update using (bucket_id='fig-media' and (auth.jwt()->'app_metadata'->>'role')='admin') with check (bucket_id='fig-media' and (auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Admins delete FIG media" on storage.objects for delete using (bucket_id='fig-media' and (auth.jwt()->'app_metadata'->>'role')='admin');
