-- JH MADA OFISIALY — extension Espace Client Premium
-- À exécuter dans Supabase SQL Editor après le schéma initial.

alter table public.profiles add column if not exists phone text not null default '';
alter table public.profiles add column if not exists company text not null default '';
alter table public.orders add column if not exists admin_note text not null default '';
alter table public.orders add column if not exists due_date date;

-- Empêche un client de modifier lui-même son rôle.
drop policy if exists "profile update self" on public.profiles;
create policy "profile update own details" on public.profiles
for update to authenticated
using (id = auth.uid() or public.is_jh_admin())
with check ((id = auth.uid() and role = 'client') or public.is_jh_admin());

create table if not exists public.order_messages (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1500),
  created_at timestamptz not null default now()
);
create index if not exists order_messages_order_created_idx on public.order_messages(order_id, created_at);
alter table public.order_messages enable row level security;

drop policy if exists "order messages read participant" on public.order_messages;
create policy "order messages read participant" on public.order_messages
for select to authenticated using (
  public.is_jh_admin() or exists (
    select 1 from public.orders o where o.id = order_id and o.client_id = auth.uid()
  )
);
drop policy if exists "order messages insert participant" on public.order_messages;
create policy "order messages insert participant" on public.order_messages
for insert to authenticated with check (
  sender_id = auth.uid() and (
    public.is_jh_admin() or exists (
      select 1 from public.orders o where o.id = order_id and o.client_id = auth.uid()
    )
  )
);

-- Autorise le client à modifier uniquement les informations de contact de son profil.
-- Les champs sensibles comme role restent protégés par la policy ci-dessus.

-- Attribution du rôle admin : exécuter manuellement après création du compte propriétaire.
-- update public.profiles set role = 'admin'
-- where id = (select id from auth.users where email = 'VOTRE_EMAIL');
