-- JH MADA 2.5 — stockage privé des codes sources créés dans le générateur de site.
-- À exécuter après les schémas Supabase 2.4 déjà installés.
create table if not exists public.jh_source_projects (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  client_id uuid not null references auth.users(id) on delete cascade,
  output_type text not null check (output_type in ('site','apk')),
  file_name text not null,
  storage_path text not null unique,
  created_at timestamptz not null default now()
);
create index if not exists jh_source_projects_order_idx on public.jh_source_projects(order_id);
create index if not exists jh_source_projects_client_idx on public.jh_source_projects(client_id);
alter table public.jh_source_projects enable row level security;
drop policy if exists "JH source owner or admin read" on public.jh_source_projects;
create policy "JH source owner or admin read" on public.jh_source_projects for select to authenticated
using (client_id = auth.uid() or exists (select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
drop policy if exists "JH clients submit own source" on public.jh_source_projects;
create policy "JH clients submit own source" on public.jh_source_projects for insert to authenticated
with check (client_id = auth.uid() and exists (select 1 from public.orders o where o.id=order_id and o.client_id=auth.uid()));
drop policy if exists "JH admins delete source metadata" on public.jh_source_projects;
create policy "JH admins delete source metadata" on public.jh_source_projects for delete to authenticated
using (exists (select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('jh-source-code','jh-source-code',false,10485760,array['text/html','text/plain'])
on conflict (id) do update set public=false,file_size_limit=10485760,allowed_mime_types=array['text/html','text/plain'];
drop policy if exists "JH source storage owner or admin read" on storage.objects;
create policy "JH source storage owner or admin read" on storage.objects for select to authenticated
using (bucket_id='jh-source-code' and (split_part(name,'/',1)=auth.uid()::text or exists (select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')));
drop policy if exists "JH clients upload own source" on storage.objects;
create policy "JH clients upload own source" on storage.objects for insert to authenticated
with check (bucket_id='jh-source-code' and split_part(name,'/',1)=auth.uid()::text);
drop policy if exists "JH admins delete source files" on storage.objects;
create policy "JH admins delete source files" on storage.objects for delete to authenticated
using (bucket_id='jh-source-code' and exists (select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
