-- AgentTrack — schéma initial Supabase
-- À exécuter une seule fois dans Supabase > SQL Editor.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  display_name text not null,
  role text not null check (role in ('manager','chef','agent')),
  team text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profile read self or manager" on public.profiles;
create policy "profile read self or manager"
on public.profiles for select to authenticated
using (
  id = auth.uid()
  or exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.role = 'manager'
  )
);

drop policy if exists "manager inserts profiles" on public.profiles;
create policy "manager inserts profiles"
on public.profiles for insert to authenticated
with check (
  exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.role = 'manager'
  )
);

drop policy if exists "manager updates profiles" on public.profiles;
create policy "manager updates profiles"
on public.profiles for update to authenticated
using (
  exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.role = 'manager'
  )
)
with check (
  exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.role = 'manager'
  )
);

-- Les comptes sont créés par la fonction Edge create-agent-account.
-- Aucun compte agent n'est créé automatiquement.
