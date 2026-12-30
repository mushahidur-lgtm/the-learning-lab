-- The Learning Lab. Every row belongs to one signed-in owner; nobody else can read or change it.
-- Composite keys (id, user_id) stop a row from pointing at another owner's course or category.

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  parent_id uuid,
  title text not null check (length(trim(title)) between 1 and 120),
  position double precision not null default 0,
  deleted_at timestamptz,
  unique (id, user_id),
  check (parent_id <> id),
  foreign key (parent_id, user_id) references public.categories (id, user_id) on delete cascade
);
create index on public.categories (user_id);
create index on public.categories (parent_id, user_id);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  category_id uuid not null,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  code text not null check (length(trim(code)) between 1 and 40),
  title text not null check (length(trim(title)) between 1 and 200),
  description text not null default '',
  type text not null default 'standard' check (type in ('standard', 'interactive')),
  manifest jsonb not null default '{"modules": []}' check (jsonb_typeof(manifest -> 'modules') = 'array'),
  position double precision not null default 0,
  deleted_at timestamptz,
  unique (id, user_id),
  unique (user_id, slug),
  foreign key (category_id, user_id) references public.categories (id, user_id) on delete cascade
);
create index on public.courses (category_id, user_id);

-- One row per finished lesson, so an old tab on another device can't erase newer progress
create table public.lesson_progress (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  course_id uuid not null,
  lesson_id text not null check (length(lesson_id) between 1 and 200),
  done_at timestamptz not null default now(),
  primary key (course_id, lesson_id),
  foreign key (course_id, user_id) references public.courses (id, user_id) on delete cascade
);
create index on public.lesson_progress (user_id);
create index on public.lesson_progress (course_id, user_id);

-- Saved with "where revision = the one I read", so two devices can't silently overwrite each other
create table public.course_state (
  course_id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  at_lesson text,
  last_studied timestamptz,
  state jsonb,
  revision integer not null default 1,
  foreign key (course_id, user_id) references public.courses (id, user_id) on delete cascade
);
create index on public.course_state (user_id);
create index on public.course_state (course_id, user_id);

create table public.notes (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  course_id uuid not null,
  lesson_id text not null check (length(lesson_id) between 1 and 200),
  body text not null check (length(body) <= 100000),
  updated_at timestamptz not null default now(),
  primary key (course_id, lesson_id),
  foreign key (course_id, user_id) references public.courses (id, user_id) on delete cascade
);
create index on public.notes (user_id);
create index on public.notes (course_id, user_id);

create table public.bookmarks (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  course_id uuid not null,
  lesson_id text not null check (length(lesson_id) between 1 and 200),
  created_at timestamptz not null default now(),
  primary key (course_id, lesson_id),
  foreign key (course_id, user_id) references public.courses (id, user_id) on delete cascade
);
create index on public.bookmarks (user_id);
create index on public.bookmarks (course_id, user_id);

-- Details are typed in by the owner. Nothing is fetched from Udemy.
create table public.udemy_courses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  course_id uuid not null,
  url text not null check (url ~ '^https://' and length(url) <= 2000),
  title text not null check (length(trim(title)) between 1 and 300),
  instructor text not null default '',
  thumbnail text check (thumbnail ~ '^https://' and length(thumbnail) <= 2000),
  position double precision not null default 0,
  done_at timestamptz,
  unique (id, user_id),
  foreign key (course_id, user_id) references public.courses (id, user_id) on delete cascade
);
create index on public.udemy_courses (user_id);
create index on public.udemy_courses (course_id, user_id);

create table public.udemy_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  udemy_id uuid not null,
  -- A lesson or module id from the course outline; null means the course as a whole
  target_id text check (length(target_id) between 1 and 200),
  url text not null check (url ~ '^https://' and length(url) <= 2000),
  title text not null check (length(trim(title)) between 1 and 300),
  position double precision not null default 0,
  done_at timestamptz,
  foreign key (udemy_id, user_id) references public.udemy_courses (id, user_id) on delete cascade
);
create index on public.udemy_links (user_id);
create index on public.udemy_links (udemy_id, user_id);

create table public.paths (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check (length(trim(title)) between 1 and 120),
  position double precision not null default 0,
  unique (id, user_id)
);
create index on public.paths (user_id);

create table public.path_courses (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  path_id uuid not null,
  course_id uuid not null,
  position double precision not null default 0,
  primary key (path_id, course_id),
  foreign key (path_id, user_id) references public.paths (id, user_id) on delete cascade,
  foreign key (course_id, user_id) references public.courses (id, user_id) on delete cascade
);
create index on public.path_courses (user_id);
create index on public.path_courses (path_id, user_id);
create index on public.path_courses (course_id, user_id);

do $$
declare t text;
begin
  foreach t in array array['categories', 'courses', 'lesson_progress', 'course_state', 'notes', 'bookmarks', 'udemy_courses', 'udemy_links', 'paths', 'path_courses'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "owner only" on public.%I for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
  end loop;
end $$;

-- Course files: {user id}/{course id}/...
insert into storage.buckets (id, name, public, file_size_limit) values ('courses', 'courses', false, 20971520);
create policy "course files, owner only" on storage.objects for all to authenticated
  using (bucket_id = 'courses' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'courses' and (storage.foldername(name))[1] = (select auth.uid())::text);
