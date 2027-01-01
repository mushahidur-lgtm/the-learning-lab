# Security audit: what was fixed, and what comes next

31 December 2026. Numbers as in the [audit](02-SECURITY-AUDIT.md).

## 1. Result

11 of 17 findings are fixed and published. One Medium and five Low findings remain, each with its reason. No live data, table or rule was changed for these fixes.

## 2. Fixed

| ID | What was done | Commit |
|---|---|---|
| SL-01 | `frame.html` does nothing unless it is in the app's sandbox. **Sign out on all devices** ends older sign-ins | `ecf2690` |
| SL-03 | Every file of a package or backup is checked for name, type and size | `d27a5d1` |
| SL-08 | The same answer for every address | `d27a5d1` |
| SL-05, SL-06 | Checks, browser tests and publishing are separate jobs. The last one runs only after the others, without installing anything | `ce168c4` |
| SL-15 | The types of the tests are checked | `ce168c4` |
| SL-04 | Both texts of a note are kept | `03888bd` |
| SL-07 | A read that began before something was sent is thrown away | `03888bd` |
| SL-10 | The migrations have the names the live project uses | `120e49a` |
| SL-13 | A password on a backup, if you want one | `120e49a` |
| SL-09 | Another address needs its own key beside it, or the app stops | `03888bd` |

## 3. Not fixed, and why

| ID | Why | What helps meanwhile |
|---|---|---|
| SL-02 | It needs another address, which the owner has to choose | Publish nothing under this GitHub account that you don't trust. Sign out when you share a computer |
| SL-11 | Needs Supabase's paid plan | A password from a password manager, used nowhere else, and two-step sign-in |
| SL-12 | Changes the live project, so it needs a clear yes | The app itself already refuses other types |
| SL-14 | Harmless. A clean-up that guesses wrong would delete lesson text | Keep the page open during an import |
| SL-16 | A property of the hosted service | Make tables with a migration only, and look at the security advisor |
| SL-17 | GitHub Pages can't send the header | Normal browsers show the sign-in form there, not the library |

## 4. Order of work

What is left for the owner is in one list, in [Known issues](../reviews/KNOWN-ISSUES.md#to-do-by-the-owner-in-this-order).

## 5. Checks after each change

| Change | Check |
|---|---|
| New address | Sign in, password email, one import, Practice, and the frame attack test |
| Protected `main` | A pull request with a failing test can't be merged |
| File types | Import a course, read a lesson, open Practice |
| Any database change | `npm test`, then the security advisor |
| Any change to `frame.html` or messages | `npm run test:e2e`, in all three engines on GitHub |

## 6. File names and types

Allowed are the characters Supabase's file store itself accepts (checked in its source on 31 December), except `?`, which would cut the address short. Not allowed: `..`, `.`, empty parts, a leading `/`, and a leading `@`, which marks a course's later versions.

The file store refuses names like `é.png`, which would have stopped the whole import. Such a file is left out and named, and the import goes on.

Types: `md`, `html`, `json`, `css`, `js`, `svg`, `png`, `jpg`, `jpeg`, `webp`, `gif`, `pdf`. All 281 files in the live store were `md`, `json` or `html` on 31 December. Hidden files such as `.DS_Store` are passed over without a word.

### Before running the file type migration

`supabase/migrations/20261231200000_course_file_types.sql` changes one setting of the `courses` bucket. It touches no file.

1. Publish the app that checks types first. The older app would show a plain "not saved" for other types.
2. Run it, or set the same types by hand under Storage, Files, `courses`, Edit bucket. Supabase advises changing storage through its own screens or API, so by hand is the safer of the two.
3. Check: import a course, then read a lesson.

To undo it, clear the list of types.
