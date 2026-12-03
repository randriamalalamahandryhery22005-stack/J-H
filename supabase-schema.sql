-- JH MADA OFISIALY : schéma initial Supabase
-- À exécuter dans Supabase > SQL Editor. Ne jamais exposer la clé service_role.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'client' check (role in ('client','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  reference text not null unique default ('JH-' || upper(substr(encode(gen_random_bytes(6),'hex'),1,10))),
  project_type text not null,
  description text not null default '',
  budget text not null default 'À définir ensemble',
  status text not null default 'Reçue' check (status in ('Reçue','Étude','Devis envoyé','En attente de paiement','En cours','En validation','Terminée','Annulée')),
  progress integer not null default 0 check (progress between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_jh_user()
returns trigger language plpgsql security definer set search_path = public
as $$ begin
  insert into public.profiles(id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''))
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created_jh on auth.users;
create trigger on_auth_user_created_jh after insert on auth.users
for each row execute procedure public.handle_new_jh_user();

create or replace function public.is_jh_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin'); $$;

alter table public.profiles enable row level security;
alter table public.orders enable row level security;

drop policy if exists "profile read self or admin" on public.profiles;
create policy "profile read self or admin" on public.profiles for select to authenticated
using (id = auth.uid() or public.is_jh_admin());
drop policy if exists "profile update self" on public.profiles;
create policy "profile update self" on public.profiles for update to authenticated
using (id = auth.uid()) with check (id = auth.uid() and role = 'client');

drop policy if exists "client create own order" on public.orders;
create policy "client create own order" on public.orders for insert to authenticated
with check (client_id = auth.uid());
drop policy if exists "client read own or admin all" on public.orders;
create policy "client read own or admin all" on public.orders for select to authenticated
using (client_id = auth.uid() or public.is_jh_admin());
drop policy if exists "admin update orders" on public.orders;
create policy "admin update orders" on public.orders for update to authenticated
using (public.is_jh_admin()) with check (public.is_jh_admin());

-- Après avoir créé votre compte client, attribuez le rôle administrateur UNE FOIS :
-- update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'VOTRE_EMAIL');
