-- JH MADA AI STUDIO 2.7 : publication publique et mise à jour des sites générés
create table if not exists public.jh_published_sites (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  slug text not null,
  title text not null,
  prompt text not null default '',
  storage_prefix text not null,
  public_url text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(owner_id, slug)
);

alter table public.jh_published_sites add column if not exists prompt text not null default '';
alter table public.jh_published_sites enable row level security;
drop policy if exists "Owners read own published sites" on public.jh_published_sites;
create policy "Owners read own published sites" on public.jh_published_sites
 for select to authenticated using (auth.uid() = owner_id);
drop policy if exists "Owners create own published sites" on public.jh_published_sites;
create policy "Owners create own published sites" on public.jh_published_sites
 for insert to authenticated with check (auth.uid() = owner_id);
drop policy if exists "Owners update own published sites" on public.jh_published_sites;
create policy "Owners update own published sites" on public.jh_published_sites
 for update to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
drop policy if exists "Owners delete own published sites" on public.jh_published_sites;
create policy "Owners delete own published sites" on public.jh_published_sites
 for delete to authenticated using (auth.uid() = owner_id);

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('jh-published-sites','jh-published-sites',true,10485760,array['text/html','text/css','text/javascript','application/javascript'])
on conflict (id) do update set public=true, file_size_limit=10485760;

drop policy if exists "Public can read published JH sites" on storage.objects;
create policy "Public can read published JH sites" on storage.objects
 for select to public using (bucket_id = 'jh-published-sites');
drop policy if exists "Users upload own JH published sites" on storage.objects;
create policy "Users upload own JH published sites" on storage.objects
 for insert to authenticated with check (bucket_id = 'jh-published-sites' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users update own JH published sites" on storage.objects;
create policy "Users update own JH published sites" on storage.objects
 for update to authenticated using (bucket_id = 'jh-published-sites' and (storage.foldername(name))[1] = auth.uid()::text)
 with check (bucket_id = 'jh-published-sites' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users delete own JH published sites" on storage.objects;
create policy "Users delete own JH published sites" on storage.objects
 for delete to authenticated using (bucket_id = 'jh-published-sites' and (storage.foldername(name))[1] = auth.uid()::text);
