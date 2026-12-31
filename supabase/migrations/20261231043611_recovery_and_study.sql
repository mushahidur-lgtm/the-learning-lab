-- Restoring backups, all-or-nothing imports with earlier versions, study tools and two-step sign-in.
-- Only adds. Nothing that exists is changed or removed, and the app published before this keeps working.

/* Course versions */

-- `folder` is where the course's files are: null means {user}/{course}/, otherwise {user}/{course}/{folder}/.
-- `hashes` are the SHA-256 of the files as imported, so text edited in the app can be told apart later.
alter table public.courses
  add column folder text check (folder ~ '^@[a-z0-9-]{1,60}$'),
  add column content_version integer not null default 1,
  add column imported_at timestamptz,
  add column hashes jsonb check (jsonb_typeof(hashes) = 'object');

create table public.course_versions (
  course_id uuid not null,
  version integer not null,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  folder text,
  code text not null,
  title text not null,
  description text not null,
  type text not null,
  manifest jsonb not null,
  hashes jsonb,
  imported_at timestamptz,
  replaced_at timestamptz not null default now(),
  primary key (course_id, version),
  foreign key (course_id, user_id) references public.courses (id, user_id) on delete cascade
);
create index on public.course_versions (user_id);
create index on public.course_versions (course_id, user_id);

/* Study tools */

create table public.objectives (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  day date not null,
  title text not null check (length(trim(title)) between 1 and 200),
  position double precision not null default 0,
  done_at timestamptz
);
create index on public.objectives (user_id, day);

create table public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  course_id uuid not null,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  check (ended_at >= started_at),
  foreign key (course_id, user_id) references public.courses (id, user_id) on delete cascade
);
create index on public.study_sessions (user_id, started_at);
create index on public.study_sessions (course_id, user_id);

-- A row appears the first time a lesson is revised. Before that, the app works out the date from when it was finished.
create table public.reviews (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  course_id uuid not null,
  lesson_id text not null check (length(lesson_id) between 1 and 200),
  due_on date not null,
  step smallint not null default 0 check (step between 0 and 10),
  rating text not null check (rating in ('knew', 'again')),
  reviewed_at timestamptz not null default now(),
  primary key (course_id, lesson_id),
  foreign key (course_id, user_id) references public.courses (id, user_id) on delete cascade
);
create index on public.reviews (user_id);
create index on public.reviews (course_id, user_id);

-- Practice results come from a course's own page, so the database limits them too. Rows already there aren't checked.
alter table public.course_state add constraint course_state_state_check
  check (state is null or (jsonb_typeof(state) = 'object' and octet_length(state::text) <= 1000000)) not valid;

/* Access */

-- True unless the account has an authenticator app and this sign-in hasn't used it.
create schema if not exists private;
create function private.second_step_done() returns boolean
  language sql stable security definer set search_path = '' as $$
  select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
    or not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified')
$$;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
revoke all on function private.second_step_done() from public, anon;
grant execute on function private.second_step_done() to authenticated;

do $$
declare t text;
begin
  foreach t in array array['course_versions', 'objectives', 'study_sessions', 'reviews'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "owner only" on public.%I for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
  end loop;
  foreach t in array array['categories', 'courses', 'lesson_progress', 'course_state', 'notes', 'bookmarks', 'udemy_courses', 'udemy_links', 'paths', 'path_courses', 'course_versions', 'objectives', 'study_sessions', 'reviews'] loop
    execute format('create policy "second step, when it is on" on public.%I as restrictive for all to authenticated using ((select private.second_step_done())) with check ((select private.second_step_done()))', t);
  end loop;
end $$;
create policy "course files, second step when it is on" on storage.objects as restrictive for all to authenticated
  using (bucket_id <> 'courses' or (select private.second_step_done()))
  with check (bucket_id <> 'courses' or (select private.second_step_done()));

/* Changes that happen whole or not at all. They run as the signed-in user, so the access rules above still apply. */

-- p: { categories: [...], courses: [{ id, expect, ... }] }. `expect` is the version being replaced, null for a new course.
create function public.import_courses(p jsonb) returns void
  language plpgsql security invoker set search_path = '' as $$
declare c record; old public.courses; next integer;
begin
  insert into public.categories (id, title, parent_id, position)
    select r.id, r.title, r.parent_id, r.position
    from jsonb_array_elements(coalesce(p -> 'categories', '[]')) with ordinality e(v, n), jsonb_populate_record(null::public.categories, e.v) r order by e.n;
  for c in select r.*, (e.v ->> 'expect')::integer as expect
    from jsonb_array_elements(p -> 'courses') with ordinality e(v, n), jsonb_populate_record(null::public.courses, e.v) r order by e.n
  loop
    if c.expect is null then
      insert into public.courses (id, slug, code, title, description, type, manifest, hashes, category_id, position, imported_at)
        values (c.id, c.slug, c.code, c.title, c.description, c.type, c.manifest, c.hashes, c.category_id, c.position, now());
      continue;
    end if;
    select * into old from public.courses where id = c.id and content_version = c.expect for update;
    if not found then raise exception 'course changed since it was read' using errcode = '40001'; end if;
    select greatest(c.expect, max(version)) + 1 into next from public.course_versions where course_id = c.id;
    insert into public.course_versions (course_id, version, folder, code, title, description, type, manifest, hashes, imported_at)
      values (old.id, old.content_version, old.folder, old.code, old.title, old.description, old.type, old.manifest, old.hashes, old.imported_at);
    update public.courses set code = c.code, title = c.title, description = c.description, type = c.type, manifest = c.manifest, hashes = c.hashes, folder = c.folder,
      content_version = next, imported_at = now(), deleted_at = null, category_id = coalesce(c.category_id, old.category_id), position = coalesce(c.position, old.position)
      where id = c.id;
  end loop;
end $$;

-- Swaps a course with one of its earlier versions, so both are still there afterwards.
create function public.use_course_version(p_course uuid, p_version integer) returns void
  language plpgsql security invoker set search_path = '' as $$
declare old public.courses; v public.course_versions;
begin
  select * into old from public.courses where id = p_course for update;
  delete from public.course_versions where course_id = p_course and version = p_version returning * into v;
  if old.id is null or v.course_id is null then raise exception 'no such version' using errcode = '40001'; end if;
  insert into public.course_versions (course_id, version, folder, code, title, description, type, manifest, hashes, imported_at)
    values (old.id, old.content_version, old.folder, old.code, old.title, old.description, old.type, old.manifest, old.hashes, old.imported_at);
  update public.courses set code = v.code, title = v.title, description = v.description, type = v.type, manifest = v.manifest, hashes = v.hashes, folder = v.folder,
    content_version = v.version, imported_at = v.imported_at where id = p_course;
end $$;

-- Adds the rows of a backup. A row that is already there wins; the one exception is a course without practice results, which receives them.
-- Returns how many rows of each kind were added.
create function public.restore_backup(p jsonb) returns jsonb
  language plpgsql security invoker set search_path = '' as $$
declare n integer; out jsonb := '{}';
begin
  -- Parents before children: a category's parent has to exist first
  insert into public.categories (id, title, parent_id, position, deleted_at)
    select id, title, parent_id, position, deleted_at from jsonb_populate_recordset(null::public.categories, p -> 'categories') order by parent_id is not null on conflict do nothing;
  get diagnostics n = row_count; out := out || jsonb_build_object('categories', n);
  insert into public.courses (id, category_id, slug, code, title, description, type, manifest, position, deleted_at, hashes)
    select id, category_id, slug, code, title, description, type, manifest, position, deleted_at, hashes from jsonb_populate_recordset(null::public.courses, p -> 'courses') on conflict do nothing;
  get diagnostics n = row_count; out := out || jsonb_build_object('courses', n);
  insert into public.lesson_progress (course_id, lesson_id, done_at)
    select course_id, lesson_id, done_at from jsonb_populate_recordset(null::public.lesson_progress, p -> 'lesson_progress') on conflict do nothing;
  get diagnostics n = row_count; out := out || jsonb_build_object('lesson_progress', n);
  insert into public.course_state as s (course_id, at_lesson, last_studied, state)
    select course_id, at_lesson, last_studied, state from jsonb_populate_recordset(null::public.course_state, p -> 'course_state')
    on conflict (course_id) do update set state = excluded.state, revision = s.revision + 1 where s.state is null and excluded.state is not null;
  get diagnostics n = row_count; out := out || jsonb_build_object('course_state', n);
  insert into public.notes (course_id, lesson_id, body, updated_at)
    select course_id, lesson_id, body, updated_at from jsonb_populate_recordset(null::public.notes, p -> 'notes') on conflict do nothing;
  get diagnostics n = row_count; out := out || jsonb_build_object('notes', n);
  insert into public.bookmarks (course_id, lesson_id, created_at)
    select course_id, lesson_id, created_at from jsonb_populate_recordset(null::public.bookmarks, p -> 'bookmarks') on conflict do nothing;
  get diagnostics n = row_count; out := out || jsonb_build_object('bookmarks', n);
  insert into public.udemy_courses (id, course_id, url, title, instructor, thumbnail, position, done_at)
    select id, course_id, url, title, instructor, thumbnail, position, done_at from jsonb_populate_recordset(null::public.udemy_courses, p -> 'udemy_courses') on conflict do nothing;
  get diagnostics n = row_count; out := out || jsonb_build_object('udemy_courses', n);
  insert into public.udemy_links (id, udemy_id, target_id, url, title, position, done_at)
    select id, udemy_id, target_id, url, title, position, done_at from jsonb_populate_recordset(null::public.udemy_links, p -> 'udemy_links') on conflict do nothing;
  get diagnostics n = row_count; out := out || jsonb_build_object('udemy_links', n);
  insert into public.paths (id, title, position)
    select id, title, position from jsonb_populate_recordset(null::public.paths, p -> 'paths') on conflict do nothing;
  get diagnostics n = row_count; out := out || jsonb_build_object('paths', n);
  insert into public.path_courses (path_id, course_id, position)
    select path_id, course_id, position from jsonb_populate_recordset(null::public.path_courses, p -> 'path_courses') on conflict do nothing;
  get diagnostics n = row_count; out := out || jsonb_build_object('path_courses', n);
  insert into public.objectives (id, day, title, position, done_at)
    select id, day, title, position, done_at from jsonb_populate_recordset(null::public.objectives, p -> 'objectives') on conflict do nothing;
  get diagnostics n = row_count; out := out || jsonb_build_object('objectives', n);
  insert into public.study_sessions (id, course_id, started_at, ended_at)
    select id, course_id, started_at, ended_at from jsonb_populate_recordset(null::public.study_sessions, p -> 'study_sessions') on conflict do nothing;
  get diagnostics n = row_count; out := out || jsonb_build_object('study_sessions', n);
  insert into public.reviews (course_id, lesson_id, due_on, step, rating, reviewed_at)
    select course_id, lesson_id, due_on, step, rating, reviewed_at from jsonb_populate_recordset(null::public.reviews, p -> 'reviews') on conflict do nothing;
  get diagnostics n = row_count; out := out || jsonb_build_object('reviews', n);
  return out;
end $$;

revoke all on function public.import_courses(jsonb), public.use_course_version(uuid, integer), public.restore_backup(jsonb) from public, anon;
grant execute on function public.import_courses(jsonb), public.use_course_version(uuid, integer), public.restore_backup(jsonb) to authenticated;
