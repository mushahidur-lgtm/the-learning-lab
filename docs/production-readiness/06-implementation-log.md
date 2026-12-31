# Implementation log

31 December 2026. Commits after `55c8eff`.

| Commit | What | Published |
|---|---|---|
| `ecf2690` | The course frame works only inside the app. Sign out on all devices | Yes |
| `d27a5d1` | File names and types. One answer to password requests | Yes |
| `ce168c4` | More browser tests, types of the tests, publishing after every check | Yes |
| `03888bd` | Notes: nothing typed is lost, and both texts are kept | Yes |
| `120e49a` | Backup passwords. Migration names | Yes |
| `139d0b5`, `4c3f7d0` | Documents, and a limit on what a long offline note sends | Yes |

## Files

| New | For |
|---|---|
| `src/lock.ts` | Locks and opens a backup |
| `supabase/migrations/20261231200000_course_file_types.sql` | File types of the bucket. Not run |
| `tests/notes.test.ts`, `tests/lock.test.ts`, `tests/e2e/study.e2e.ts` | Tests |
| `tsconfig.tests.json` | Types of the tests |
| `docs/production-readiness/` | These documents |

Changed: `public/frame.html`, `src/Account.tsx`, `Backup.tsx`, `Security.tsx`, `backup.ts`, `db.ts`, `model.ts`, `packages.ts`, `store.ts`, `sync.ts`, `styles.css` (one space), `pages.yml`, `package.json`, the test helpers, and the documents that describe all this. Renamed: the two older migrations, with their content untouched.

**Dependencies:** `@types/node`, for development only. Nothing was added to what visitors load.

## Tests

| | Before | After |
|---|---|---|
| Unit | 73 | 92 |
| Browser | 21 passed, 2 skipped | 32 passed, 3 skipped (Firefox) |
| 29 older checks, kept outside the repo | 29 | 29. One looked for "Sign out" and had to be told which of the two buttons |

Changed tests: `backup`, `model`, `packages`, `schema`, and `frame` and `manage` in the browser. No existing expectation was loosened.

## Problems

**Found and fixed:** baseline findings 1, 3, 4, 7, 8, 9, 10, 13 (the password) and 15. Findings 5 and 6, about publishing, ran on GitHub the same day. On the way: an older read that ended last could bring back an old course title. A review of this work found that hours of writing one note offline could have made its request too long to send, which would have held up every later change. That is fixed and tested. The buttons under the new password fields touched them.

**Found, not fixed**

| Finding | Why |
|---|---|
| 2. Shared address | Needs the owner's decision about a new address |
| 11. Leaked passwords | Needs the Pro plan |
| 12. File types in the bucket | Ready, needs the owner's yes, because it changes the live project |
| 13. Earlier versions aren't in backups | Left out on purpose. They would multiply the size |
| 14. Files left by a closed page during an import | Harmless. A clean-up that guesses wrong would delete lesson text |
| 16. New dashboard tables start open | A habit, in the checklist |
| 17. The app inside another page | GitHub Pages can't prevent it |

## Left for the owner

1. Done: published on 31 December 2026.
2. Site URL and password length in Supabase, and the rest of the [checklist](05-supabase-dashboard-checklist.md).
3. Decide about the app's address and the file type limit.
4. Protect `main` and turn on Dependabot on GitHub.
5. Do the [recovery exercise](03-backup-and-disaster-recovery.md) with a test project.
