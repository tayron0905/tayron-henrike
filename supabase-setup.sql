-- Im Supabase SQL Editor ausführen.
-- Erstellt eine private Fotogalerie. Nur angemeldete Benutzer dürfen Fotos sehen/hochladen.
create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  title text,
  created_at timestamptz not null default now()
);

alter table public.memories enable row level security;

drop policy if exists "Authenticated users can view memories" on public.memories;
create policy "Authenticated users can view memories"
on public.memories for select to authenticated using (true);

drop policy if exists "Authenticated users can add memories" on public.memories;
create policy "Authenticated users can add memories"
on public.memories for insert to authenticated with check (true);

-- Privater Storage-Bucket
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('couple-memories', 'couple-memories', false, 10485760, array['image/jpeg','image/png','image/webp','image/gif','image/heic'])
on conflict (id) do update set public = false;

drop policy if exists "Authenticated users can view couple photos" on storage.objects;
create policy "Authenticated users can view couple photos"
on storage.objects for select to authenticated
using (bucket_id = 'couple-memories');

drop policy if exists "Authenticated users can upload couple photos" on storage.objects;
create policy "Authenticated users can upload couple photos"
on storage.objects for insert to authenticated
with check (bucket_id = 'couple-memories');

drop policy if exists "Users can delete own uploaded photos" on storage.objects;
create policy "Users can delete own uploaded photos"
on storage.objects for delete to authenticated
using (bucket_id = 'couple-memories' and (storage.foldername(name))[1] = auth.uid()::text);