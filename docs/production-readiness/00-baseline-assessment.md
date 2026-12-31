# Baseline assessment

31 December 2026, commit `55c8eff`, which is also what is published. No application code, setting or data was changed for this. The live database was only read.

**Later the same day:** the fix for finding 1 was published and checked on the live site. This file stays as it was written before the work. What was done is in the [log](06-implementation-log.md), and where things stand is in the [final report](07-final-production-readiness-report.md). The status of every finding is in the [remediation report](../security-audit/03-REMEDIATION-REPORT.md).

How sure each statement is: **Proven** (run or queried today), **Read** (seen in the code) or **Not verified**.

## Summary

The base is sound. Access rules hold on every table, the live schema matches the migrations, all tests pass and no dependency has a known vulnerability. One serious hole was found: another website can use `frame.html` to read the owner's sign-in. It should be fixed and published before the rest of this phase.

## Findings

| # | Finding | Severity | Evidence |
|---|---|---|---|
| 1 | Another website can run its own code on the app's address and read the sign-in | **High** | Proven |
| 2 | Two other sites share the app's address, and so its browser storage | Medium | Proven |
| 3 | File names in packages and backups aren't all checked | Low | Proven up to the request, not on the hosted file store |
| 4 | An old offline note replaces a newer one from another device, without a word | Medium | Proven |
| 5 | The browser tests don't stop a bad publish | Medium | Read |
| 6 | The publishing job runs package install scripts while it holds publishing rights | Low | Read |
| 7 | Text typed while the app is reading the library can be lost | Medium | Proven |
| 8 | Asking twice for a password link can show whether an address has an account | Low | Read, not verified on the live service |
| 9 | `npm run dev` uses the live database, and only the address can be swapped, not the key | Low | Read |
| 10 | The migration names in the repo and in the live history differ | Low | Proven |
| 11 | Leaked password protection is off | Low | Proven, Supabase advisor |
| 12 | The file bucket accepts any type | Low | Proven |
| 13 | Backups aren't encrypted, and leave out earlier versions of courses | Low | Read |
| 14 | Closing the page during an import or restore leaves unused files behind | Low | Read |
| 15 | Test files aren't type-checked | Low | Proven |
| 16 | A new table made in the dashboard is open to everyone until row security is turned on | Low | Proven, default grants |
| 17 | Any website can show the app inside its own page | Low | Read |

### 1. `frame.html` trusts whoever embeds it

`public/frame.html` writes the page it is sent into itself. The app loads it with `sandbox="allow-scripts"`, which gives it an address of its own. The file doesn't check for that. Any website can embed it without the sandbox and send it a page, and that page then runs as `mushahidur-lgtm.github.io`.

Tried on a local copy, from a different site:

| Browser | Reads the stored sign-in |
|---|---|
| WebKit, and Chromium as the test tool starts it | At once |
| Chromium with separate storage for embedded sites, as in normal Chrome | After one click on the hostile page, through a window it opens |

It needs the owner to visit a hostile page in the browser where they are signed in. A stolen sign-in opens the whole library, also with two-step sign-in on, because that step has been done already. The hole came with the last release, on 30 December. The earlier security review missed it: it tested what a course page can do, not who else can load the frame.

**Fix:** `frame.html` refuses to do anything unless it is sandboxed (`self.origin === "null"`). One line, plus the attack as a test. **Until it is live:** sign out when not studying. **Afterwards:** end all older sign-ins. The app can only end the current one, so the fix adds a button for all devices. By Supabase's documentation, an access token that was already taken still works until it runs out, usually within an hour. There is no sign that anyone has used this, but nothing would show it either.

### 2. A shared address

`arsenal-hub` and `carry-you` are published under the same `mushahidur-lgtm.github.io`. To a browser all three are one site. A fault in either, or in a script it loads, could read this app's sign-in. Code here can't prevent that. **Fix:** give the app an address of its own, either a custom domain (costs money) or a separate free GitHub account or organisation. The owner decides.

### 3. File names in packages and backups

Lesson files are checked against a safe pattern, other files aren't. A path with `..` in a crafted backup passes the check, and the upload request then points at another folder of the same owner. The author would have to know the random id of one of the owner's courses, for example from an old backup. Supabase's library stops paths that leave the bucket, and the access rules stop other accounts. Names with `?` or `#` are cut short. **Fix:** refuse `..`, `.` and empty parts, a leading `/`, `\`, `?`, `#`, `%` and control characters, and list what was refused. Names like `image (1).png` or `é.png` go on working.

### 4. Notes from two devices

Write a note offline on one device, then a longer one on another. When the first reconnects, its older text replaces the newer. Practice results and lessons are protected against this, notes aren't. **Fix:** when the saved note isn't the one the edit started from, keep both texts in the note, with a line between them. No database change.

### 7. Reading while saving

The app reads the library again when you come back to its tab. If a note is sent while that read is on its way, the read brings back the older text, and the box shows it. The next key pressed then saves the older text over the new. In the test, a paragraph was lost for good. Finished lessons briefly look unfinished in the same way. **Fix:** throw away a read that began before something was sent, and read again. This has to come before finding 4, or it would look like a clash between devices.

### 8. Password links

The app says the same for any address, except for "too many tries". Supabase documents a wait of 60 seconds between password emails. If only existing accounts reach it, the answer gives them away. **Fix in the app:** the same message then too, with "If nothing arrives, wait an hour and try again." The service's own reply can't be changed from here. With sign-up closed and one owner, this matters little.

### 17. Showing the app inside another page

GitHub Pages can't send the header that forbids this, and browsers ignore it in the page itself. Normal browsers give an embedded site separate storage, so it would show the sign-in form, not the library. A hosting service that can send headers would solve it. Not worth moving for by itself.

## Your seven findings, checked

| Yours | Result |
|---|---|
| Leaked password protection is off | **Confirmed** by the live advisor. Supabase's documentation says it needs the paid Pro plan, so it is your choice |
| Browser tests aren't in the deployment gate | **Confirmed.** `pages.yml` runs `npm ci`, `npm test`, `npm run build`, then publishes |
| Private bucket without type limits | **Confirmed.** 20 MB per file. All 281 files are Markdown, JSON or HTML, the largest 76 kB |
| Dashboard settings need checking | **Partly done.** Proven from outside: sign-up is closed, email must be confirmed, email is the only way in, and the site's address is an allowed redirect. Not verified: email delivery, rate limits, session length, server-side password rules, the full redirect list |
| Three unused indexes | **Confirmed, and expected.** Each supports a foreign key, and its table is new. Removing them would slow down deleting a course. Keep them |
| Backups aren't encrypted | **Confirmed** |
| Optional two-step sign-in, enforced when on | **Confirmed.** A restrictive rule on all 14 tables and on files. Real codes on the hosted service are untested |

## As it is now

### Architecture

React 19 and TypeScript, built by Vite 8, published as static files on GitHub Pages. About 2,700 lines of code and 8 runtime dependencies. The browser talks straight to Supabase, so the database's rules are the real security boundary.

| Part | Where |
|---|---|
| State, saving, files | `src/store.ts`, `src/sync.ts` |
| Sign-in | `src/SignIn.tsx`, `src/Security.tsx` |
| Courses and practice frame | `src/Course.tsx`, `src/practice.ts`, `public/frame.html` |
| Import | `src/packages.ts`, `src/model.ts` |
| Backup and restore | `src/backup.ts`, `src/restore.ts`, `src/zip.ts` |

### Sign-in

Email and password, recovery by email, password change, optional authenticator apps. No sign-up form. The session is kept in the browser's local storage, which is why findings 1 and 2 matter. Nothing in `src` writes to the console, and error messages are in plain words without internals. Email confirmation is a dashboard setting.

### Database

PostgreSQL 17.12, 14 tables, 27 foreign keys, no views, no triggers.

- Row security is on for all 14. Each has one rule for the owner, with `USING` and `WITH CHECK` on `auth.uid()`, and one restrictive rule for two-step sign-in. A restrictive rule can't be got around by adding another permissive one.
- Foreign keys include the owner, so a row can't point at another account's course.
- Anonymous visitors have no rights on any table or app function.
- Three functions run with the caller's rights. One helper has higher rights, takes no input and has a fixed, empty search path.
- `user_metadata` isn't used for access.
- One check, on practice results, applies to new rows only. That was intended.

**Repo against live:** columns, constraints, indexes, function bodies and policies of `public` give the same fingerprint from the migrations as from the live database. Only the history names differ (finding 10): `20261230014500` and `20261230230000` in the repo, `20261230022027` and `20261231043611` live. The Supabase command line would think neither had been run. Renaming the two files fixes it.

### Files

One private bucket, `courses`. Paths start with the owner's id, and the rules check that. No path in the app shows a file directly: lesson text goes through a Markdown reader that ignores HTML, and practice pages go into the frame.

### Practice frame

Sandboxed without `allow-same-origin`, with a policy that allows inline code and nothing from outside. Messages are accepted from that frame only, then checked for type, form and size. A hostile page is tested in Chromium and WebKit. Finding 1 is about the frame used **outside** the app.

### Backup and restore

A zip with a version number, counts and SHA-256 checksums. Restore shows a preview, never overwrites, and adds all records in one transaction. It covers everything on your list except earlier versions of courses. 17 unit tests and one through the screens, including damaged files, lost connections and a file made by the previous release.

### Tests and publishing

Run today, side by side:

| Check | Result |
|---|---|
| Unit tests | 73 passed |
| Browser tests | 21 passed, 2 skipped: Firefox can't start on this computer |
| Build and type check of `src` | Passed. Largest file 527 kB, 156 kB compressed |
| `npm audit` | No known vulnerabilities |

The tests use a real Postgres in memory with the project's migrations, and no production data. That is version 19, while the live database is 17.12, so a difference between the two would not show. Sign-in, email and storage are stood in for, so no hosted test project is needed for CI.

| Journey you listed | Browser test today |
|---|---|
| Wrong password, sign-in, recovery, protected page, reload | Yes, across two tests |
| Sign-out | No |
| Finish a lesson, notes, offline, two devices | Yes |
| Add and remove a bookmark, learning paths | Pages are opened, not used |
| Import, preview, update, progress kept, earlier version | Yes |
| Malformed package | Unit test only |
| Backup, damaged file, restore, run twice | Yes. Interrupted restore: unit tests |
| Frame isolation, malformed messages | Yes |
| Messages from another window | No, though the code checks it |

Also: `main` isn't protected on GitHub, Dependabot's security updates are off, secret scanning is on.

### Known technical debt

- A development setup that points at the live database (9), migration names that differ (10), files left by an interrupted import (14), tests without type checks (15).
- Limits marked in the code: backups up to 65,535 files and 4 GB, read up to 500 MB, and practice pages that must hold everything in one file.
- Several long, dense lines in `src` and `tests`, which make changes harder to review.

## Plan

Each step is its own commit, with the test written first. Nothing is published or changed in Supabase without your yes.

| Step | What | Findings |
|---|---|---|
| **0. Urgent** | Close the frame hole and add "Sign out on all devices". Tested by attacking it from another site in Chromium and WebKit, and by running the CCAO-F practice tests again. Its own branch from `main`, so this file isn't published with it. Also corrects the changelog, which still says the last release isn't out | 1 |
| **1. Security** | Safe paths for every file, the password link message, `01-security-hardening.md`, `supabase-auth-settings.md` | 3, 8, 11 |
| **2. Tests and CI** | Missing browser tests. Verify and publish as separate jobs, with browser tests in between, rights only where needed, and results kept when something fails. Browsers that don't start count as failures there. A weekly run | 5, 6, 15 |
| **3. Reliability** | Read again after sending, then keep both notes, then a separate development key | 7, 4, 9 |
| **4. Backup** | Optional password on backups with the browser's own cryptography (AES-GCM, PBKDF2), no new dependency. Old backups go on working. A recovery exercise for a test project | 13 |
| **5. The rest** | Rename the migrations, performance report, dashboard checklist, log, prompts, final report | 10, 14 |

### Needs your decision

| | Question | Recommendation |
|---|---|---|
| A | Publish step 0 as soon as it is tested? | Yes |
| B | Which address should the app have in the long run? | A free GitHub organisation just for this app. Let every change be sent and sign out at the old address first, because both stay behind there. Then change the redirect address in Supabase and sign in again |
| C | Two notes that clash: keep both texts in one note? | Yes |
| D | Optional password on backups? | Yes. A lost password means a lost backup, and the screen will say so |
| E | Limit file types in the bucket? This is a live database change | Yes, but last: only the types the importer knows, and the importer names the ones it refuses first |
| F | Add `@types/node` for type-checking the tests? | Yes. It is used in development only |

### Left out on purpose

- Removing the three indexes.
- Making two-step sign-in compulsory. Without recovery codes it can lock you out.
- Earlier course versions in backups. They would multiply the size, and the current text is there.
- A new state library, or splitting the main file further. Nothing measured asks for it.
