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

-- Un utilisateur ne peut lire que son propre profil.
-- Les opérations administratives passent exclusivement par la fonction Edge
-- qui utilise la clé service_role conservée côté serveur.
drop policy if exists "profile read self or manager" on public.profiles;
drop policy if exists "profile read self" on public.profiles;
drop policy if exists "manager inserts profiles" on public.profiles;
drop policy if exists "manager updates profiles" on public.profiles;

create policy "profile read self"
on public.profiles for select to authenticated
using (id = auth.uid());

-- Les comptes agents sont créés par create-agent-account.
-- Aucun compte agent n'est créé automatiquement.
