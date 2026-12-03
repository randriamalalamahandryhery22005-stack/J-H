-- JH MADA OFISIALY — extension Premium 2.4
-- Exécuter après supabase-schema.sql et supabase-schema-espace-client.sql.
-- Paiements : le client saisit la référence de transaction reçue de son opérateur.
-- L'admin compare cette référence avec le SMS/relevé reçu sur son compte, puis valide.
-- Aucun code secret d'administration n'est exposé au navigateur du client.

alter table public.orders add column if not exists quoted_price bigint;
alter table public.orders add column if not exists payment_status text not null default 'non_paye';
alter table public.orders add column if not exists delivered_at timestamptz;

create table if not exists public.jh_payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  client_id uuid not null references public.profiles(id) on delete cascade,
  amount_mga bigint not null check (amount_mga between 1 and 1000000000),
  transaction_reference text not null check (char_length(transaction_reference) between 5 and 100),
  status text not null default 'pending' check (status in ('pending','approved','rejected','expired')),
  expires_at timestamptz not null default (now() + interval '24 hours'),
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  verified_at timestamptz,
  unique (order_id, transaction_reference)
);
create index if not exists jh_payments_order_created_idx on public.jh_payments(order_id, created_at desc);
create index if not exists jh_payments_status_idx on public.jh_payments(status, expires_at);
alter table public.jh_payments enable row level security;

drop policy if exists "jh payment client insert own" on public.jh_payments;
create policy "jh payment client insert own" on public.jh_payments for insert to authenticated
with check (client_id = auth.uid() and status = 'pending' and exists (
  select 1 from public.orders o where o.id = order_id and o.client_id = auth.uid()
));
drop policy if exists "jh payment read owner or admin" on public.jh_payments;
create policy "jh payment read owner or admin" on public.jh_payments for select to authenticated
using (client_id = auth.uid() or public.is_jh_admin());

-- Les références saisies par le client sont comparées côté serveur à la référence
-- que l'administrateur a reçue directement de MVola/Orange Money/Airtel Money.
create or replace function public.jh_admin_approve_payment(p_payment_id uuid, p_received_reference text)
returns boolean language plpgsql security definer set search_path = public
as $$
declare v_payment public.jh_payments%rowtype;
begin
  if not public.is_jh_admin() then raise exception 'Accès administrateur requis'; end if;
  select * into v_payment from public.jh_payments where id = p_payment_id for update;
  if not found then raise exception 'Paiement introuvable'; end if;
  if v_payment.status <> 'pending' then raise exception 'Cette demande de paiement n’est plus en attente'; end if;
  if v_payment.expires_at <= now() then
    update public.jh_payments set status = 'expired' where id = p_payment_id;
    return false;
  end if;
  if upper(trim(coalesce(p_received_reference,''))) <> upper(trim(v_payment.transaction_reference)) then
    raise exception 'La référence ne correspond pas';
  end if;
  update public.jh_payments set status = 'approved', verified_at = now() where id = p_payment_id;
  update public.orders set payment_status = 'paye', status = case when status in ('Reçue','Étude','Devis envoyé','En attente de paiement') then 'En cours' else status end,
    progress = greatest(progress, 35), updated_at = now()
    where id = v_payment.order_id;
  return true;
end; $$;
revoke all on function public.jh_admin_approve_payment(uuid,text) from public;
grant execute on function public.jh_admin_approve_payment(uuid,text) to authenticated;

create or replace function public.jh_expire_pending_payments()
returns integer language plpgsql security definer set search_path = public
as $$
declare v_count integer;
begin
  update public.jh_payments set status = 'expired'
  where status = 'pending' and expires_at <= now();
  get diagnostics v_count = row_count;
  return v_count;
end; $$;
revoke all on function public.jh_expire_pending_payments() from public;
grant execute on function public.jh_expire_pending_payments() to authenticated;

create table if not exists public.jh_deliverables (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  client_id uuid not null references public.profiles(id) on delete cascade,
  file_name text not null,
  storage_path text not null unique,
  description text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists jh_deliverables_order_idx on public.jh_deliverables(order_id, created_at desc);
alter table public.jh_deliverables enable row level security;
drop policy if exists "jh deliverables read owner or admin" on public.jh_deliverables;
create policy "jh deliverables read owner or admin" on public.jh_deliverables for select to authenticated
using (client_id = auth.uid() or public.is_jh_admin());
drop policy if exists "jh deliverables admin insert" on public.jh_deliverables;
create policy "jh deliverables admin insert" on public.jh_deliverables for insert to authenticated
with check (public.is_jh_admin());
drop policy if exists "jh deliverables admin delete" on public.jh_deliverables;
create policy "jh deliverables admin delete" on public.jh_deliverables for delete to authenticated
using (public.is_jh_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('jh-deliverables','jh-deliverables',false,52428800,
  array['application/zip','application/pdf','application/vnd.android.package-archive','application/octet-stream','image/png','image/jpeg','text/plain'])
on conflict (id) do update set public = false, file_size_limit = 52428800;

drop policy if exists "jh deliverable admin upload" on storage.objects;
create policy "jh deliverable admin upload" on storage.objects for insert to authenticated
with check (bucket_id = 'jh-deliverables' and public.is_jh_admin());
drop policy if exists "jh deliverable owner or admin read" on storage.objects;
create policy "jh deliverable owner or admin read" on storage.objects for select to authenticated
using (bucket_id = 'jh-deliverables' and (
  public.is_jh_admin() or exists (
    select 1 from public.jh_deliverables d
    where d.storage_path = name and d.client_id = auth.uid()
  )
));
drop policy if exists "jh deliverable admin delete object" on storage.objects;
create policy "jh deliverable admin delete object" on storage.objects for delete to authenticated
using (bucket_id = 'jh-deliverables' and public.is_jh_admin());

-- Sécurité : seul l'administrateur peut fixer un tarif final sur une commande.
create or replace function public.jh_protect_order_quote()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if (new.quoted_price is distinct from old.quoted_price or new.payment_status is distinct from old.payment_status)
     and not public.is_jh_admin() then
    raise exception 'Seul le studio peut modifier le devis ou le statut de paiement';
  end if;
  return new;
end; $$;
drop trigger if exists jh_protect_order_quote_trigger on public.orders;
create trigger jh_protect_order_quote_trigger before update on public.orders
for each row execute function public.jh_protect_order_quote();

-- Contrôle serveur : le client ne peut déclarer qu'un paiement égal au devis accepté.
create or replace function public.jh_validate_payment_insert()
returns trigger language plpgsql security definer set search_path = public
as $$
declare v_order public.orders%rowtype;
begin
  select * into v_order from public.orders where id = new.order_id and client_id = new.client_id;
  if not found then raise exception 'Commande introuvable pour ce compte'; end if;
  if v_order.quoted_price is null then raise exception 'Le devis doit être confirmé avant le paiement'; end if;
  if new.amount_mga <> v_order.quoted_price then raise exception 'Le montant doit correspondre exactement au devis'; end if;
  if v_order.payment_status = 'paye' then raise exception 'Cette commande est déjà payée'; end if;
  return new;
end; $$;
drop trigger if exists jh_validate_payment_insert_trigger on public.jh_payments;
create trigger jh_validate_payment_insert_trigger before insert on public.jh_payments
for each row execute function public.jh_validate_payment_insert();

-- Limite le tarif final défini par l'administrateur à la fourchette annoncée.
alter table public.orders drop constraint if exists jh_order_quote_range;
alter table public.orders add constraint jh_order_quote_range
check (quoted_price is null or quoted_price between 50000 and 450000);

-- Empêche la livraison d'un livrable tant que le paiement n'est pas approuvé.
create or replace function public.jh_require_paid_order_for_delivery()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_jh_admin() then raise exception 'Accès administrateur requis'; end if;
  if not exists (select 1 from public.orders where id = new.order_id and client_id = new.client_id and payment_status = 'paye') then
    raise exception 'Le paiement de cette commande doit être confirmé avant la livraison';
  end if;
  return new;
end; $$;
drop trigger if exists jh_require_paid_order_delivery_trigger on public.jh_deliverables;
create trigger jh_require_paid_order_delivery_trigger before insert on public.jh_deliverables
for each row execute function public.jh_require_paid_order_for_delivery();

-- Si pg_cron est disponible sur le projet Supabase, expiration automatique toutes les 5 minutes.
-- Sinon, l'application expire les demandes dès la prochaine ouverture de l'espace client/admin.
do $$
begin
  begin
    execute 'create extension if not exists pg_cron';
    if not exists (select 1 from cron.job where jobname = 'jh-expire-pending-payments') then
      perform cron.schedule('jh-expire-pending-payments','*/5 * * * *','select public.jh_expire_pending_payments()');
    end if;
  exception when others then
    raise notice 'pg_cron non disponible ; expiration à la prochaine ouverture de la plateforme.';
  end;
end $$;

create unique index if not exists jh_one_pending_payment_per_order
on public.jh_payments(order_id) where status = 'pending';

create or replace function public.jh_mark_payment_pending()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  update public.orders set payment_status = 'en_verification', status = 'En attente de paiement', updated_at = now()
  where id = new.order_id and payment_status <> 'paye';
  return new;
end; $$;
drop trigger if exists jh_mark_payment_pending_trigger on public.jh_payments;
create trigger jh_mark_payment_pending_trigger after insert on public.jh_payments
for each row execute function public.jh_mark_payment_pending();

create or replace function public.jh_reset_expired_payment_order()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if new.status = 'expired' and old.status = 'pending' then
    update public.orders set payment_status = 'non_paye', updated_at = now()
    where id = new.order_id and payment_status = 'en_verification';
  end if;
  return new;
end; $$;
drop trigger if exists jh_reset_expired_payment_order_trigger on public.jh_payments;
create trigger jh_reset_expired_payment_order_trigger after update of status on public.jh_payments
for each row execute function public.jh_reset_expired_payment_order();

-- Coordonnées e-mail disponibles dans le tableau de bord administrateur.
alter table public.profiles add column if not exists email text not null default '';
update public.profiles p set email = u.email
from auth.users u where u.id = p.id and coalesce(p.email,'') = '';
create or replace function public.handle_new_jh_user()
returns trigger language plpgsql security definer set search_path = public
as $$ begin
  insert into public.profiles(id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), coalesce(new.email,''))
  on conflict (id) do update set email = excluded.email;
  return new;
end; $$;
