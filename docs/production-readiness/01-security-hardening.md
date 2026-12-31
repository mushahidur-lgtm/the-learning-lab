# Security hardening

31 December 2026. The findings are numbered as in the [baseline](00-baseline-assessment.md). Everything here is published, except the file type migration, which hasn't been run.

## What changed

| # | Before | Now | Tested by |
|---|---|---|---|
| 1 | Another website could load `frame.html` and run its own page on the app's address | The frame does nothing outside the app's sandbox. **Published 31 December** | The attack itself, in Chromium and WebKit, also against the live site |
| 1 | You could sign out on one device only | Settings has **Sign out on all devices**. **Published 31 December** | `manage.e2e.ts` |
| 3 | Only lesson files had their names checked | Every file of a package or backup is checked for name, type and size (`badFile` in `src/model.ts`). What is refused is listed with the reason, and the rest goes in | `model`, `packages` and `backup` tests |
| 8 | "Too many tries" could show that an address has an account | The same answer for every address. Only a lost connection is reported | `manage.e2e.ts` |
| 12 | The file store took any type | A migration is ready. **Not run on the live database** | `schema.test.ts` |
| 9 | Development could use another address, but not another key | `VITE_SUPABASE_URL` needs `VITE_SUPABASE_KEY` beside it, or the app stops | By reading only |

## File names

Allowed are the characters Supabase's file store itself accepts (checked in its source on 31 December), except `?`, which would cut the address short. Not allowed: `..`, `.`, empty parts, a leading `/`, and a leading `@`, which marks a course's later versions.

The baseline said names like `é.png` go on working. By the file store's source that is wrong: it refuses them, which would have stopped the whole import. Such a file is now left out and named, and the import goes on.

Types: `md`, `html`, `json`, `css`, `js`, `svg`, `png`, `jpg`, `jpeg`, `webp`, `gif`, `pdf`. All 281 files in the live store were `md`, `json` or `html` on 31 December. Hidden files such as `.DS_Store` are passed over without a word.

## Checked and left as it is

- **Access rules.** Each of the 14 tables has an owner rule and a restrictive rule for two-step sign-in. A new test adds a loose rule and shows that the second step still holds.
- **Leaked passwords.** Off, and it needs the Pro plan. See [the settings guide](supabase-auth-settings.md).
- **Two-step sign-in** stays optional. There are no recovery codes, so making it compulsory could lock the owner out.
- **The shared address.** Two other sites of the same GitHub account share this app's browser storage (finding 2). Code can't fix that. It needs an address of its own, which is the owner's decision.
- **Showing the app inside another page** (finding 17). GitHub Pages can't send the header that forbids it.

## Before running the file type migration

`supabase/migrations/20261231200000_course_file_types.sql` changes one setting of the `courses` bucket. It touches no file.

1. Publish the app that checks types first. The older app would show a plain "not saved" for other types.
2. Run it, or set the same types by hand under Storage, Files, `courses`, Edit bucket. Supabase advises changing storage through its own screens or API, so by hand is the safer of the two.
3. Check: import a course, then read a lesson.

To undo it, clear the list of types.
