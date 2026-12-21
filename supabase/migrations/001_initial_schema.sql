-- Portfolio database — initial schema (Phase 4)
-- Run this once in the Supabase SQL Editor before seed.sql.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- global_settings (singleton)
-- ---------------------------------------------------------------------------
create table if not exists public.global_settings (
  id int primary key check (id = 1),
  profile_image_url text not null default '',
  profile_image_alt text not null default 'Portrait profile photo',
  completed_projects_meter int not null default 0 check (completed_projects_meter >= 0),
  meter_auto_sync boolean not null default false,
  social_links jsonb not null default '{"x":"","github":"","linkedin":"","extra":[]}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  division text not null check (division in ('web', 'erp_pos')),
  name text not null,
  sort_order int not null default 0 check (sort_order >= 0),
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (division, name)
);

-- ---------------------------------------------------------------------------
-- projects
-- ---------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  division text not null check (division in ('web', 'erp_pos')),
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null,
  company_name text not null default '',
  ceo_names text[] not null default '{}',
  description text not null,
  images text[] not null default '{}',
  video_url text not null default '',
  gallery_url text not null default '',
  live_demo_url text not null default '',
  featured_home_slot int check (featured_home_slot in (1, 2) or featured_home_slot is null),
  published boolean not null default false,
  sort_order int not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Database-level Featured Slot Guard: at most one project per slot.
create unique index if not exists uniq_featured_home_slot
  on public.projects (featured_home_slot)
  where featured_home_slot is not null;

create index if not exists idx_projects_division_published
  on public.projects (division, published, sort_order);
create index if not exists idx_categories_division_visible
  on public.categories (division, is_visible, sort_order);

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_global_settings_updated_at on public.global_settings;
create trigger trg_global_settings_updated_at
  before update on public.global_settings
  for each row execute function public.set_updated_at();

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.global_settings enable row level security;
alter table public.categories enable row level security;
alter table public.projects enable row level security;

-- global_settings: anon SELECT; authenticated SELECT + UPDATE.
drop policy if exists "anon_read_global_settings" on public.global_settings;
create policy "anon_read_global_settings"
  on public.global_settings for select to anon using (true);

drop policy if exists "auth_read_global_settings" on public.global_settings;
create policy "auth_read_global_settings"
  on public.global_settings for select to authenticated using (true);

drop policy if exists "auth_update_global_settings" on public.global_settings;
create policy "auth_update_global_settings"
  on public.global_settings for update to authenticated
  using (true) with check (true);

-- categories: anon SELECT only visible; authenticated full CRUD.
drop policy if exists "anon_read_visible_categories" on public.categories;
create policy "anon_read_visible_categories"
  on public.categories for select to anon using (is_visible = true);

drop policy if exists "auth_read_categories" on public.categories;
create policy "auth_read_categories"
  on public.categories for select to authenticated using (true);

drop policy if exists "auth_insert_categories" on public.categories;
create policy "auth_insert_categories"
  on public.categories for insert to authenticated with check (true);

drop policy if exists "auth_update_categories" on public.categories;
create policy "auth_update_categories"
  on public.categories for update to authenticated
  using (true) with check (true);

drop policy if exists "auth_delete_categories" on public.categories;
create policy "auth_delete_categories"
  on public.categories for delete to authenticated using (true);

-- projects: anon SELECT only published; authenticated full CRUD.
drop policy if exists "anon_read_published_projects" on public.projects;
create policy "anon_read_published_projects"
  on public.projects for select to anon using (published = true);

drop policy if exists "auth_read_projects" on public.projects;
create policy "auth_read_projects"
  on public.projects for select to authenticated using (true);

drop policy if exists "auth_insert_projects" on public.projects;
create policy "auth_insert_projects"
  on public.projects for insert to authenticated with check (true);

drop policy if exists "auth_update_projects" on public.projects;
create policy "auth_update_projects"
  on public.projects for update to authenticated
  using (true) with check (true);

drop policy if exists "auth_delete_projects" on public.projects;
create policy "auth_delete_projects"
  on public.projects for delete to authenticated using (true);

-- ---------------------------------------------------------------------------
-- Storage buckets: public read, authenticated write
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('profile', 'profile', true), ('projects', 'projects', true)
on conflict (id) do update set public = true;

drop policy if exists "public_read_profile_images" on storage.objects;
create policy "public_read_profile_images"
  on storage.objects for select to public using (bucket_id = 'profile');

drop policy if exists "auth_insert_profile_images" on storage.objects;
create policy "auth_insert_profile_images"
  on storage.objects for insert to authenticated with check (bucket_id = 'profile');

drop policy if exists "auth_update_profile_images" on storage.objects;
create policy "auth_update_profile_images"
  on storage.objects for update to authenticated
  using (bucket_id = 'profile') with check (bucket_id = 'profile');

drop policy if exists "auth_delete_profile_images" on storage.objects;
create policy "auth_delete_profile_images"
  on storage.objects for delete to authenticated using (bucket_id = 'profile');

drop policy if exists "public_read_project_images" on storage.objects;
create policy "public_read_project_images"
  on storage.objects for select to public using (bucket_id = 'projects');

drop policy if exists "auth_insert_project_images" on storage.objects;
create policy "auth_insert_project_images"
  on storage.objects for insert to authenticated with check (bucket_id = 'projects');

drop policy if exists "auth_update_project_images" on storage.objects;
create policy "auth_update_project_images"
  on storage.objects for update to authenticated
  using (bucket_id = 'projects') with check (bucket_id = 'projects');

drop policy if exists "auth_delete_project_images" on storage.objects;
create policy "auth_delete_project_images"
  on storage.objects for delete to authenticated using (bucket_id = 'projects');
