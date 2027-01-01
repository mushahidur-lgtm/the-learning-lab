# 2. Supabase security review

1 January 2027. Everything was read, nothing was changed. No content of anyone's rows was looked at.

**PASS**: the live setting or rule was read today and is as it should be. Where behaviour was tested, the text says on what. **NEEDS ATTENTION**: seen, and not as it should be. **NOT VERIFIED**: only the dashboard shows it. **REQUIRES OWNER APPROVAL**: ready, but it waits for your yes.

## Summary

Nobody can read or change data without signing in: that was tried on the live project. A signed-in person reaches only their own rows and files: the rules for that were read on the live project, and they were tested on a Postgres in memory with the same migrations. Nobody signed in to the live project to try it. What remains are settings that only you can change.

| Subject | Status |
|---|---|
| Access without signing in | PASS |
| Row security on all 14 tables | PASS |
| Two-step sign-in enforced by the database | PASS |
| Database functions | PASS |
| File store: private, own folder only, 20 MB | PASS |
| Sign-up closed, email only, emails confirmed | PASS |
| Live database against the repository | PASS |
| Leaked password protection | NEEDS ATTENTION, but not available on the Free plan |
| Site URL | NEEDS ATTENTION, as seen on 31 December. NOT VERIFIED today |
| Minimum password length, redirect list, sessions, rate limits, email sending, TOTP setting | NOT VERIFIED |
| File type limit | REQUIRES OWNER APPROVAL |
| Three unused indexes | PASS. Keep them |

## Confirmed live

### Access without signing in
With the public key and no sign-in, each of the 14 tables answers 401, "permission denied". The file store lists no bucket and serves no file publicly. The GraphQL extension is off.

### Row security
- Row security is on for every table in `public`.
- Each has one rule, "owner only", for signed-in people: `auth.uid() = user_id`, for reading **and** for writing (`USING` and `WITH CHECK`). Nobody can hand a row to someone else.
- Composite foreign keys (`id`, `user_id`) stop a row from pointing at another person's course or category.
- `anon` has no rights on any table. `authenticated` can't empty a table with `TRUNCATE`, which row security wouldn't stop.
- No rule uses `user_metadata`, which people can change themselves.

### Two-step sign-in
| Step | How it works | Status |
|---|---|---|
| Rule in the database | A *restrictive* rule on every table and on the files. Someone with a confirmed authenticator app and a sign-in without its code reads and writes nothing. Another rule can't loosen it | PASS. The rule was read live, and tested in `schema.test.ts` |
| Turning it on | Needs a right code before it counts. An app that was begun and never confirmed is removed first | PASS in `manage.e2e.ts`, against a stand-in |
| Signing in | Any of the owner's apps will do. The library isn't loaded before the code | PASS in `signin.test.ts` and `manage.e2e.ts` |
| Refreshing a sign-in | The level is in the token, and the database reads it at each request | PASS in the tests. NOT VERIFIED against the hosted service |
| Removing an app | Supabase asks for a sign-in with the code. The app then renews the sign-in | PASS in the tests. NOT VERIFIED against the hosted service |
| Losing every app | There are no recovery codes. Only the dashboard helps | By design. Add two apps |

It is a choice, not an obligation. Making it an obligation would lock out anyone without an app at the next request, so it isn't proposed.

### Database functions
| Function | Runs as | `search_path` | Who may call it |
|---|---|---|---|
| `import_courses`, `use_course_version`, `restore_backup` | The signed-in person, so row security applies | Empty | Signed-in people only |
| `private.second_step_done` | Its owner, because it has to read the list of authenticator apps | Empty | Signed-in people only, and its schema isn't offered by the API |

`second_step_done` takes no input and answers yes or no about the caller only. There is no way to gain rights through it.

### File store
- The bucket `courses` is private and limited to 20 MB a file.
- A person reaches only the folder with their own id, and the two-step rule applies there too.
- Files in it today are JSON, Markdown and HTML, and each has the type the app gives it.

### Sign-in settings that the project shows publicly
Sign-up is off. Anonymous sign-in is off. Email is the only way in. An email address has to be confirmed. Keep sign-up off: this is a site for one owner, and no document asks for more.

### Database against repository
Both applied migrations hold the same SQL as their files. The first file has two extra comment lines at the top. The third migration isn't applied, as the documents say.

## Findings

| Level | Finding | What to do |
|---|---|---|
| Medium | The Site URL was `http://localhost:3000` on 31 December. A link in an email that names no allowed address leads there | You: see below |
| Low | The app asks for 12 characters in a password. Whether the server does too can't be seen from here | You: see below |
| Low | The file store takes any type of file from a signed-in owner. The app itself checks types | Your yes, see below |
| Low | Leaked password protection is off | Nothing on the Free plan. See below |
| Informational | Supabase gives every **new** table and function in `public` full rights for visitors by default. Today's tables had them taken away by the migrations. One made by hand in the dashboard would start open, until row security is on | Make tables with a migration only. `schema.test.ts` fails when one in a migration is open |
| Informational | An account that you don't know would be a warning | You: look at Authentication, Users |

## Leaked password protection

- **Plan:** the project is on the Free plan. [Supabase's documentation](https://supabase.com/docs/guides/auth/password-security) says this needs Pro or higher.
- **Dashboard step, if you ever have Pro:** Authentication, Sign In / Providers, Email, "Prevent use of leaked passwords", Save.
- **Existing people:** they can still sign in with the password they have. Supabase then reports it as weak. A new password that is on a list of stolen ones is refused.
- **This app:** it shows Supabase's own reason when a new password is refused. Nothing has to change.
- **Until then:** a long password from a password manager, used nowhere else, and two-step sign-in.

It wasn't tried through SQL or an undocumented API.

## File type limit: a proposal that waits for your yes

`supabase/migrations/20261231200000_course_file_types.sql` tells the bucket to take only the types a course can hold.

| Question | Answer |
|---|---|
| Which types? | Markdown, HTML, JSON, CSS, JavaScript, SVG, PNG, JPEG, WebP, GIF, PDF |
| Is that all the app needs? | Yes. It is the same list as `TYPES` in `src/model.ts`, and a test fails when the two differ |
| Imports, edited lessons, restored backups | All go through one function, `putFile`, which sets the type from the file's name |
| Files already there | They stay and can be read. The limit applies to uploads. All of today's types are on the list |
| The published app | Already checks types, so the order is safe |
| What it prevents | A signed-in owner, or someone with their sign-in, storing other types of files. It looks at the stated type, not at the content |
| What could go wrong | A later version that adds a type has to change the bucket first |

**Recommendation:** worth doing, not urgent.

**How, once you say yes:** in the dashboard under Storage, Files, `courses`, Edit bucket, enter the types, or let the migration run. Supabase advises its own screens for storage. By hand, the migration stays unapplied in the list, which does no harm: running it later sets the same value.

**Check:** import a course, open a lesson, edit a lesson's text, restore a small backup.

**To undo:** clear the list of types. In SQL: `update storage.buckets set allowed_mime_types = null where id = 'courses';`. No file is touched either way.

## The three unused indexes

| Index | Supports | Keep? |
|---|---|---|
| `course_versions_course_id_user_id_idx` | Foreign key to `courses`, `ON DELETE CASCADE` | Yes |
| `study_sessions_course_id_user_id_idx` | The same | Yes |
| `reviews_course_id_user_id_idx` | The same | Yes |

Postgres uses them when a course is deleted for good, to find the rows that go with it. They count as unused because that hasn't happened, and because the tables are small enough to read whole. For `course_versions` and `reviews` the primary key also starts with `course_id`, so those two save less. They cost next to nothing. Look again if the tables ever have many thousands of rows. No migration is proposed.

## For you to look up or change, in the dashboard

Under **Authentication**:

1. **URL Configuration, Site URL:** `https://mushahidur-lgtm.github.io/the-learning-lab/`. Save.
2. **URL Configuration, Redirect URLs:** the same address and nothing else. Password links need it.
3. **Sign In / Providers, Email:** minimum password length 12. Save. Your present password goes on working.
4. **Multi-Factor:** TOTP is on.
5. **Sessions:** the access token lasts 3600 seconds, the default. The other limits need Pro.
6. **Rate Limits:** the defaults.
7. **Emails:** the built-in service is meant for members of your own organisation and sends a few an hour. Enough for one owner. Send yourself one password email to be sure.
8. **Users:** only accounts you made.

The reasons and checks are in [Supabase and GitHub settings](../SUPABASE-AND-GITHUB-SETTINGS.md).
