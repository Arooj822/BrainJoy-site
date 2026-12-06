# BrainJoy classroom database contract

Audience: developers (human or AI) building Teacher Portal features against the live BrainJoy backend.
This document is safe to share: it contains no keys, secrets, connection strings or credentials. The portal pages already carry a configured Supabase client (anon key, safe for browsers); use that client exactly as the existing pages do.

Last verified against production: 2026-12-06 (section 2.8 added same day).

## 1. How the portal talks to the database

- Everything goes through the Supabase JS client already configured on the portal pages (`platform/app/config.js` + the vendored supabase-js bundle). Never create a new client, never embed any key yourself.
- All data access is through Postgres functions called with `client.rpc('<function_name>', { ...params })`. Do NOT query tables directly (`.from(...)`): the classroom tables live in the `brainjoy` schema and are not readable or writable from the browser by design.
- Auth: the signed-in user's session does the work. Every function below reads `auth.uid()` internally and checks ownership/membership itself. A signed-out call fails with an error like `Sign in first`. There is nothing extra to pass for authorization; if the caller is not allowed, the function raises an error.
- Errors arrive as normal supabase-js errors; the server message (e.g. `Class not available`) is in `error.message` and is written to be shown to the user.
- All functions are `SECURITY DEFINER` with a fixed `search_path`. Treat their names, parameters and return shapes below as the stable contract; do not rely on anything else about their internals.

## 2. Functions the portal may call

### 2.1 Teacher dashboard (read aggregate)

`bj_dashboard()` -> jsonb

No parameters. One call returns everything the signed-in user needs for the portal home:

- `classes`: array of `{ id, title, owner (bool), join_code (only present when owner=true) }` - classes the user owns plus classes they are a member of.
- `assignments`: array of `{ id, class_id, title, closed, created_at, open_at, due_at, n_questions, members (count, only for the owner) }`.
- `results`: array of `{ assignment_id, student_id, nickname, score, total, submitted_at }` - attempts the caller may see (owner of the class, the student themself, or a linked parent).
- `linked_students`, `pending_parents`, `linked_parents`: arrays of user ids (parent-linking state).
- `admin`: boolean.

Prefer this aggregate over many small calls on page load.

### 2.2 Classes

`bj_create_class(p_title text)` -> jsonb `{ id, title, join_code }`
Creates a plain class owned by the caller. Limits: 30 classes per teacher, 10 new classes per teacher per day.

`bj_class_create_v2(p_title text, p_subject text default '', p_grade text default '', p_standards text[] default '{}', p_start_date date default null, p_end_date date default null, p_tags text[] default '{}', p_picture text default '')` -> jsonb `{ id, join_code, title, ... }`
Creates a class with full metadata. Same 30/10 limits. Validates: title required (max 80 chars stored), end date after start date, max 10 standards, max 10 tags. The join code is a fresh 6-character uppercase code.

`bj_class_list_v2()` -> jsonb array of full class rows (all columns of `brainjoy.classes`, including `archived_at`), newest first, owned by the caller. Use `archived_at` to split active vs archived counts; null means active.

`bj_class_update(p_class uuid, p_title text default null, p_subject text default null, p_grade text default null, p_standards text[] default null, p_start_date date default null, p_end_date date default null, p_tags text[] default null, p_picture text default null)` -> jsonb `{ id, updated: true }`
Owner only (`Class not available` otherwise). Every argument left null keeps its current value. Same validations as `bj_class_create_v2`: non-empty title (max 80 chars stored), max 10 standards, max 10 tags, end date after start date.

`bj_class_archive(p_class uuid)` -> jsonb `{ id, archived: true }`
Owner only. Sets `archived_at` (idempotent; already-archived is a no-op). Refuses (`This class has live-game links. Remove those first.`) while any live-game session is linked to one of its assignments, same guard as `bj_delete_class`. An archived class keeps its members, assignments and attempts; hide it from active lists in the UI.

`bj_class_restore(p_class uuid)` -> jsonb `{ id, archived: false }`
Owner only. Clears `archived_at`.

`bj_class_roster(p_class uuid)` -> jsonb `{ class_id, members: [ { student_id, nickname, joined_at, submitted_assignments: [assignment_id, ...] } ] }`
Owner only (`Class not available` otherwise). Members ordered by join time.

`bj_delete_class(p_class uuid)` -> jsonb `{ deleted: true, members_removed, attempts_removed }`
Owner only. HARD DELETE: removes the class, its memberships, its assignments and those assignments' attempts. Refuses (`This class has live-game links. Remove those first.`) while any live-game session is linked to one of its assignments. Prefer `bj_class_archive` when the class should merely be hidden.

`bj_rotate_class_code(p_id uuid)` -> text (the new join code)
Owner only. Invalidates the old code immediately.

### 2.3 Student accounts and roster management

Students are real Supabase Auth users created by the teacher. They sign in with username + password (no email, no personal data). Their synthesized email is `<username>@students.brainjoy.invalid` - an internal detail, never show it.

`bj_create_student(p_class uuid, p_nickname text, p_username text, p_password text)` -> jsonb (student id and details)
Owner of the class only. Validation:
- username: `^[a-z0-9][a-z0-9._-]{2,29}$` (3-30 chars, lowercase letters, numbers, dots, dashes, underscores), globally unique.
- nickname: 1-30 characters (display name, the only name shown in the portal).
- password: 8-72 characters.
- class size limit: 200 students.

`bj_reset_student_password(p_class uuid, p_student uuid, p_password text)` -> boolean
Owner only. Password 8-72 chars. Works only for student accounts in that class.

`bj_kid_remove_member(p_class uuid, p_student uuid)` -> jsonb `{ removed: true, attempts_removed }`
Owner only. Removes the student from the class and deletes their attempts in that class. The student's auth account itself is not deleted.

### 2.4 Joining a class (student side)

`bj_kid_join_class(p_code text, p_nick text)` -> jsonb (class id/title and member state)
For a signed-in student account. Nickname: 2-24 chars after stripping unsafe characters, must not look like a phone number, passes a profanity filter.

`bj_join_class(p_code text)` -> jsonb `{ id, title }`
For signed-in adult accounts joining as a member. Currently gated to a limited test group (`This feature is in a limited test` error for most users). The portal should prefer teacher-created student accounts + `bj_kid_join_class`.

### 2.5 Assignments

`bj_publish(p_class uuid, p_title text, p_questions jsonb)` -> uuid (new assignment id)
Owner of the class only. Creates an assignment (a quiz attached to a class).
- title: 1-160 chars.
- questions: a jsonb ARRAY of 1-100 question objects, total size under ~3 MB.
- allowed question `type` values: `mcq, tf, short, multi, fill, num, order, match, sort, label, hotspot, poll, cloud, brainstorm, scale`. Each question must be an object with at least a string `text`.

`bj_get_assignment(p_id uuid)` -> jsonb (assignment with questions prepared for taking: correct answers stripped, order/match items shuffled deterministically)
Callable by the class owner AND by students who are members of the class. This is the right way to render an assignment for a student.

`bj_assignment_results(p_id uuid)` -> jsonb `{ id, title, questions, members (count), attempts: [ { nickname, score, total, answers, submitted_at } ] }`
Owner only. Full results grid for one assignment.

`bj_close_assignment(p_id uuid, p_closed boolean)` -> boolean
Owner only. Open/close flag (closed assignments reject submissions).

`bj_set_assignment_dates(p_id uuid, p_open timestamptz, p_due timestamptz)` -> boolean
Owner only. Either may be null (no bound); if both set, due must be after open.

`bj_submit(p_id uuid, p_answers jsonb)` -> jsonb `{ score, total, already_submitted? }`
Student (member) only. One attempt per student per assignment: a second call returns the existing score with `already_submitted: true`. Enforces closed/open/due state and guardian-consent state.

`bj_my_result(p_id uuid)` -> jsonb `{ score, total, answers, questions, ok }`
Student only, after submitting. `ok` is a per-question correctness array (null for opinion-type questions).

### 2.6 Quiz library (teacher's reusable quizzes)

These return rows of `public.bj_quizzes`:

- `bj_quiz_create(p_title text, p_quiz jsonb, p_description text default '', p_grade text default '', p_subject text default '', p_tags text[] default '{}')` -> one `bj_quizzes` row
- `bj_quiz_update(p_id uuid, ...same params...)` -> one row (owner only)
- `bj_quiz_get(p_id uuid)` -> one row
- `bj_quiz_list()` -> set of rows (the caller's quizzes)
- `bj_quiz_clone(p_library_id uuid)` -> one row (copy a shared-library quiz into the caller's library)

`bj_quizzes` columns: `id, owner, title, description, quiz (jsonb), grade, subject, tags, status, based_on, based_on_label, created_at, updated_at`.

### 2.7 Groups (learners within a class)

Groups organize the students of one class (reading group, table team, ...). A group belongs to exactly one class; a learner can be in at most one group per class (nullable `brainjoy.members.group_id`). All functions are owner-of-the-class only and carry no student data beyond the group name/note.

`bj_group_create(p_class uuid, p_name text, p_note text default '')` -> jsonb `{ id, class_id, name }`
Owner only. Name 1-40 chars (trimmed), note max 200 chars, max 20 groups per class.

`bj_group_list(p_class uuid)` -> jsonb array of `{ id, name, note, created_at, members }`
Owner only. `members` is the current learner count. Ordered by creation time; empty array when the class has no groups.

`bj_group_rename(p_group uuid, p_name text, p_note text default null)` -> jsonb `{ id, updated: true }`
Owner only. Name 1-40 chars; `p_note` null keeps the current note, pass `''` to clear it.

`bj_group_delete(p_group uuid)` -> jsonb `{ id, deleted: true, members_unassigned }`
Owner only. Learners in the group are unassigned (stay in the class); only the group is removed.

`bj_group_assign(p_group uuid, p_student uuid)` -> jsonb `{ group_id, student_id, assigned: true }`
Owner only. The student must already be a member of the group's class (`Student is not in this class` otherwise). Re-assigning moves the learner from their previous group.

`bj_group_unassign(p_group uuid, p_student uuid)` -> jsonb `{ group_id, student_id, assigned: false }`
Owner only. Removes the learner from the group; they stay in the class.

### 2.8 Teacher profile persistence

`bj_teacher_profile_get()` -> jsonb `{ full_name, teaching }`
Signed-in adult account only. Returns the caller's display name and teaching details object (`teaching` keys: `subjects, grades, curriculum, focus, homeTab, density, photoPath, timetablePath, timetableName, timetableType`; all strings, any may be empty).

`bj_teacher_profile_save(p_full_name text, p_teaching jsonb)` -> jsonb `{ saved: true }`
Signed-in adult account only. Upserts the caller's own row in `public.profiles`: display name (max 120 chars stored) and teaching details (max ~16 KB; keys outside the whitelist above are dropped). Creates the profile row if it does not exist yet.

Notes: per-account access only; there is no way to read another teacher's profile. The portal keeps a browser-local copy for offline use and syncs on save and on sign-in (an empty server profile is migrated up from the browser once).

### 2.9 Teacher media storage (photo + timetable)

Private Supabase Storage bucket `teacher-media` (not public). Each signed-in teacher can read, write, update and delete only objects under their own path prefix `<their-auth-uid>/...` (owner-only RLS on `storage.objects`). Used by the portal for:

- `avatar.jpg` - the resized teacher profile photo (<= 320 px JPEG). Path stored in `teaching.photoPath`.
- `timetable` - the uploaded school timetable file (PDF/JPG/PNG/WebP, <= 1 MB). Path in `teaching.timetablePath`; original name/type in `timetableName`/`timetableType`.

Access from the portal goes through `BJ_TEACHER_DB.storage.upload/download` (no direct URLs; the bucket is private, so objects never get public links). The portal also keeps a browser-local copy; on sign-in, missing local media is restored from the bucket. Removing the timetable clears the profile refs; the orphaned object is harmless.

## 2.10 Teacher Communities (LIVE)

Communities let teachers discover each other and talk by subject, grade and curriculum. Five tables (all in `brainjoy`, RLS enabled, NO direct client access - everything goes through the functions below, exactly like `bj_group_*`):

- `communities`: `id, name, description, visibility ('public'|'private'), subjects, curriculum, grades, created_by, archived bool, created_at`
- `community_members`: `(community_id, teacher_id) PK, role ('admin'|'member'), status ('active'|'pending'), joined_at`
- `community_invitations`: `id, community_id, teacher_id (the invitee), invited_by, status ('pending'|'accepted'|'declined'), created_at`
- `community_posts`: `id, community_id, author_id, body (1-4000 chars), removed bool, removed_by, created_at`
- `community_reports`: `id, post_id, reporter_id, reason, created_at`

Who can do what (enforced inside the functions):

- Only BrainJoy admins (a row in `brainjoy.admins`) create, edit, archive, restore or delete communities, invite by email, and see the report inbox. Community creators are added as community `admin` members automatically. Join-request approval also allows a community `admin` member.
- Any signed-in teacher sees public communities in discovery and can join them instantly; public community posts are readable by any signed-in teacher. Joining a private community creates a `pending` request that an admin approves or denies; an outstanding invitation turns a join into instant acceptance.
- Members can leave at any time, write posts in communities they belong to, and report posts. Private community posts, members and details are visible to active members (and BrainJoy admins) only.
- A post author can remove their own post; BrainJoy admins can remove any post. Reports go to the admin inbox.
- Privacy: no teacher directory exists. Members see only name + role of fellow members. Emails are never returned; invitation by email is resolved server-side.

Admin check pattern (canonical - use it for ANY new admin-only function): the helper `public.bj_is_admin()` returns boolean, defined as `exists(select 1 from brainjoy.admins where user_id = auth.uid())`. It is a SECURITY DEFINER sql function with `search_path = pg_catalog`, revoked from `public`/`anon`, granted to `authenticated` only. Every admin-only function begins with `if not public.bj_is_admin() then raise exception 'Administrator access required'; end if;`. Never query `brainjoy.admins` from client code and never invent another admin check.

Functions (all `public.bj_community_*`, authenticated role only):

- `bj_community_list()` -> `{is_admin, mine[], discover[], invitations[]}`. Community rows: `id, name, description, visibility, subjects, curriculum, grades, member_count`; mine rows add `my_status ('active'|'pending'), my_role, archived`; discover rows add `my_status` ('none' when not joined); invitation rows: `id (invitation id), community_id, name, description, visibility, invited_at`.
- `bj_community_suggested()` -> public non-archived communities the caller has not actively joined, matched against the caller's `teaching` profile subjects/curriculum/grades tokens (community-row shape).
- `bj_community_join(p_community uuid)` -> `{status: 'active'|'pending'}` (public joins instantly; private goes pending; a pending invitation accepts instantly). `bj_community_leave(p_community uuid)`. `bj_community_respond_invite(p_invitation uuid, p_accept bool)` - takes the INVITATION id from list.invitations, not the community id.
- `bj_community_members(p_community uuid)` -> `name, role, joined_at, me` (active members only; caller must be an active member or BrainJoy admin).
- `bj_community_posts(p_community uuid, p_limit int default 50)` -> `id, author, body, created_at, mine` newest first, removed excluded (public: any teacher; private: active members / BrainJoy admins).
- `bj_community_post_add(p_community uuid, p_body text)`; `bj_community_post_remove(p_post uuid)`; `bj_community_post_report(p_post uuid, p_reason text default '')`; `bj_community_reports()` (admin only) -> `report_id, post_id, post_body, post_removed, community, community_id, reporter, reason, reported_at`.
- Admin: `bj_community_create(p_name, p_description, p_visibility, p_subjects, p_curriculum, p_grades)` -> `{id}`; `bj_community_update(p_community, p_name, p_description, p_visibility, p_subjects, p_curriculum, p_grades)`; `bj_community_archive(p_community, p_archived bool default true)`; `bj_community_delete(p_community)`; `bj_community_pending(p_community)` -> `teacher_id, name, requested_at`; `bj_community_approve(p_community, p_teacher)`; `bj_community_deny(p_community, p_teacher)`; `bj_community_invite(p_community, p_email)` -> `{invited:true}` (raises 'No BrainJoy account with that email' or 'Already a member').

Portal wiring: every `bj_community_*` name is allowlisted in `BJ_TEACHER_DB.rpc`. New community functions must be added to that allowlist AND to this section before portal code calls them.

## 3. Table reference (read-only context; do NOT query directly)

- `brainjoy.classes`: `id uuid, owner_id uuid, title text, join_code text, created_at timestamptz, subject text, grade text, standards text[], start_date date, end_date date, tags text[], picture text, archived_at timestamptz` (null = active; set = archived, hidden from active lists)
- `brainjoy.members`: `class_id uuid, student_id uuid, joined_at timestamptz, nickname text, group_id uuid` (composite membership; one row per student per class; `group_id` null = not in a group)
- `brainjoy.assignments`: `id uuid, class_id uuid, title text, questions jsonb, created_at timestamptz, closed boolean, open_at timestamptz, due_at timestamptz`
- `brainjoy.attempts`: `assignment_id uuid, student_id uuid, answers jsonb, score int, total int, submitted_at timestamptz` (one row per student per assignment)
- `public.profiles`: `id uuid, email text, full_name text, avatar_url text, role text, created_at timestamptz, teaching jsonb` (teacher/adult profiles; the only profile table; `teaching` holds the section 2.8 teaching details)
- `brainjoy.communities` / `community_members` / `community_invitations` / `community_posts` / `community_reports`: teacher communities (section 2.10); RLS enabled, no direct access - use the `bj_community_*` functions
- `brainjoy.groups`: `id uuid, class_id uuid, name text, note text, created_at timestamptz` (a group of learners inside one class; RLS enabled, no direct access - use the `bj_group_*` functions)

## 4. Coming (NOT available yet - do not code against these)

The following capabilities do not exist in the production database today. They are planned but require the owner's explicit approval before any live database change. Treat them as "coming":

- Assignment edit: no function to change an assignment's title or questions after publish. (Planned: `bj_assignment_update`.)
- Assignment delete (standalone): only possible today by deleting the whole class. (Planned: `bj_delete_assignment`.)
- Member nickname edit: no function to change a student's nickname after joining. (Planned: `bj_member_rename`.)

## 5. Hard rules

1. Only the functions in section 2. Anything else (live-game `bj_live_*` functions, parent-linking functions `bj_link_parent`/`bj_approve_parent`/etc., `bj_admin_summary`, the shared-library submit/withdraw flow) belongs to other features - do not call them from classroom/learner management screens.
2. Never touch `auth.users`, `brainjoy.admins`, or any table directly. Never attempt to use a service-role key; the portal must never contain one.
3. New functions, columns or tables are live database changes and need the owner's explicit go-ahead before they are built - request them through section 4, don't create them yourself.
4. Students never carry email, real names or other personal data: teacher-created username + password, display nickname only. Keep it that way.
5. Cost/rate notes: the backend is a free-tier Supabase project. Use `bj_dashboard` for page loads instead of polling many functions; don't poll any function in a tight loop; batch user actions naturally. Built-in limits you will hit: 30 classes per teacher, 10 class creations per day, 200 students per class, 100 questions and ~3 MB per assignment.
6. Hide, don't delete, in UI copy wherever an archive feature (section 4) will eventually exist.
