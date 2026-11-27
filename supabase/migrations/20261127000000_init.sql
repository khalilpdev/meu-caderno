-- Meu Caderno — schema inicial
-- Execute este arquivo no SQL Editor do Supabase.

create extension if not exists pgcrypto;

-- updated_at automático -------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- pages: uma folha por dia ----------------------------------------------------

create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  page_date date not null,
  content text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint pages_user_date_unique unique (user_id, page_date)
);

create index if not exists pages_user_date_idx
  on public.pages (user_id, page_date desc);

drop trigger if exists pages_set_updated_at on public.pages;
create trigger pages_set_updated_at
  before update on public.pages
  for each row execute function public.set_updated_at();

-- templates: textos reutilizáveis --------------------------------------------

create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  content text not null check (char_length(content) between 1 and 50000),
  is_daily boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists templates_one_daily_per_user_idx
  on public.templates (user_id)
  where is_daily;

create index if not exists templates_user_created_idx
  on public.templates (user_id, created_at desc);

drop trigger if exists templates_set_updated_at on public.templates;
create trigger templates_set_updated_at
  before update on public.templates
  for each row execute function public.set_updated_at();

-- RLS ------------------------------------------------------------------------

alter table public.pages enable row level security;
alter table public.templates enable row level security;

drop policy if exists "pages_select_own" on public.pages;
create policy "pages_select_own" on public.pages
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "pages_insert_own" on public.pages;
create policy "pages_insert_own" on public.pages
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "pages_update_own" on public.pages;
create policy "pages_update_own" on public.pages
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "pages_delete_own" on public.pages;
create policy "pages_delete_own" on public.pages
  for delete to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "templates_select_own" on public.templates;
create policy "templates_select_own" on public.templates
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "templates_insert_own" on public.templates;
create policy "templates_insert_own" on public.templates
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "templates_update_own" on public.templates;
create policy "templates_update_own" on public.templates
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "templates_delete_own" on public.templates;
create policy "templates_delete_own" on public.templates
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Permissões explícitas ------------------------------------------------------

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.pages to authenticated;
grant select, insert, update, delete on public.templates to authenticated;
