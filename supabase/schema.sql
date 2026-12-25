-- ============================================================================
-- Notes Storage — Supabase PostgreSQL Schema & Storage Bucket Policies
-- Run this entire script inside the Supabase Dashboard -> SQL Editor.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. FOLDERS TABLE (Infinite Self-Referencing Nesting)
-- ----------------------------------------------------------------------------
create table if not exists public.folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  name text not null check (char_length(trim(name)) > 0 and char_length(name) <= 120),
  parent_id uuid references public.folders(id) on delete cascade,
  accent_color text not null default 'gold' check (accent_color in ('gold', 'sapphire', 'emerald', 'amethyst', 'crimson')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint folders_no_self_parent check (parent_id is distinct from id)
);

create index if not exists idx_folders_user_parent on public.folders (user_id, parent_id);
create index if not exists idx_folders_parent_id on public.folders (parent_id);
create index if not exists idx_folders_user_name on public.folders (user_id, name);

-- 2. FILES TABLE (Images, PDFs, Word Docs, and Built-in Markdown Notes)
-- ----------------------------------------------------------------------------
create table if not exists public.files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  folder_id uuid references public.folders(id) on delete cascade,
  name text not null check (char_length(trim(name)) > 0 and char_length(name) <= 200),
  file_type text not null check (file_type in ('image', 'pdf', 'word', 'note')),
  mime_type text,
  size_bytes bigint not null default 0 check (size_bytes >= 0),
  storage_path text,
  content text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_files_user_folder on public.files (user_id, folder_id);
create index if not exists idx_files_folder_id on public.files (folder_id);
create index if not exists idx_files_user_type on public.files (user_id, file_type);

-- 3. TRIGGERS (Auto-update timestamps & prevent cyclic folder nesting)
-- ----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_folders_updated_at on public.folders;
create trigger set_folders_updated_at
  before update on public.folders
  for each row
  execute function public.handle_updated_at();

drop trigger if exists set_files_updated_at on public.files;
create trigger set_files_updated_at
  before update on public.files
  for each row
  execute function public.handle_updated_at();

create or replace function public.prevent_folder_cycle()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  cursor_id uuid := new.parent_id;
  depth int := 0;
begin
  while cursor_id is not null loop
    if cursor_id = new.id then
      raise exception 'Circular folder hierarchy detected';
    end if;
    depth := depth + 1;
    if depth > 100 then
      raise exception 'Maximum folder nesting depth exceeded';
    end if;
    select parent_id into cursor_id from public.folders where id = cursor_id;
  end loop;
  return new;
end;
$$;

drop trigger if exists check_folder_cycle on public.folders;
create trigger check_folder_cycle
  before insert or update of parent_id on public.folders
  for each row
  execute function public.prevent_folder_cycle();

-- 4. ROW LEVEL SECURITY (Strict Per-User Isolation)
-- ----------------------------------------------------------------------------
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.folders to authenticated;
grant select, insert, update, delete on public.files to authenticated;

create index if not exists idx_files_user_updated on public.files (user_id, updated_at desc);

-- Unexposed schema for RLS lookup helpers (prevents self-referential RLS recursion 42P17)
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.user_owns_folder(target_folder_id uuid)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.folders
    where id = target_folder_id
      and user_id = (select auth.uid())
  );
$$;

revoke all on function private.user_owns_folder(uuid) from public, anon;
grant execute on function private.user_owns_folder(uuid) to authenticated;

alter table public.folders enable row level security;
alter table public.files enable row level security;

-- Folders Policies
drop policy if exists "Users can view their own folders" on public.folders;
create policy "Users can view their own folders"
  on public.folders for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own folders" on public.folders;
create policy "Users can create their own folders"
  on public.folders for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and (
      parent_id is null
      or private.user_owns_folder(parent_id)
    )
  );

drop policy if exists "Users can update their own folders" on public.folders;
create policy "Users can update their own folders"
  on public.folders for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and (
      parent_id is null
      or private.user_owns_folder(parent_id)
    )
  );

drop policy if exists "Users can delete their own folders" on public.folders;
create policy "Users can delete their own folders"
  on public.folders for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Files Policies
drop policy if exists "Users can view their own files" on public.files;
create policy "Users can view their own files"
  on public.files for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own files" on public.files;
create policy "Users can create their own files"
  on public.files for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and (
      folder_id is null
      or exists (
        select 1 from public.folders f
        where f.id = folder_id and f.user_id = (select auth.uid())
      )
    )
  );

drop policy if exists "Users can update their own files" on public.files;
create policy "Users can update their own files"
  on public.files for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and (
      folder_id is null
      or exists (
        select 1 from public.folders f
        where f.id = folder_id and f.user_id = (select auth.uid())
      )
    )
  );

drop policy if exists "Users can delete their own files" on public.files;
create policy "Users can delete their own files"
  on public.files for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 5. SUPABASE STORAGE BUCKET & POLICIES ('study-materials')
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'study-materials',
  'study-materials',
  false,
  52428800, -- 50 MB max per study file
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS: each user stores files under `<auth.uid()>/<file_uuid>-<filename>`
drop policy if exists "Users can read own study materials" on storage.objects;
create policy "Users can read own study materials"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'study-materials'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can upload own study materials" on storage.objects;
create policy "Users can upload own study materials"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'study-materials'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can update own study materials" on storage.objects;
create policy "Users can update own study materials"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'study-materials'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'study-materials'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can delete own study materials" on storage.objects;
create policy "Users can delete own study materials"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'study-materials'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
