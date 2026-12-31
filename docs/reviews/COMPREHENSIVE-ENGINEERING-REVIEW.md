# Comprehensive engineering review

Reviewed 30 December 2026 on commit `4c3b2f5`, before any code changed. Read: `PRODUCT.md`, `README.md`, everything in `docs/design/`, all of `src/`, the migration, all tests, the CCAO-F practice page and the publishing workflow. The live Supabase project was only read: policies, grants, buckets and its own advisors.

**Verdict:** a small, well-structured app with sound access rules and careful offline saving. The serious gaps are about recovery. A backup can be made but not restored, an import overwrites files in place, and a course's own page is trusted with more than it needs.

Severity: **High** can lose data or expose it. **Medium** can mislead or fail under realistic conditions. **Low** is worth fixing in passing.

## Findings

| # | Severity | Finding | Files | Fix | Verified when |
|---|---|---|---|---|---|
| 1 | High | A backup can't be restored. `my-data.json` holds progress, notes, bookmarks, links and paths, but nothing reads it back. Only course text can be imported | `store.ts`, `Account.tsx` | Restore with validation, preview and a single database transaction | A backup restored into an empty database gives the same library |
| 2 | High | The backup has no format version, counts or checksums, so damage or a future change can't be detected | `store.ts`, `zip.ts` | Versioned manifest with row counts and SHA-256 for each file | A changed, cut short or newer file is refused with a reason |
| 3 | High | An import replaces files one at a time in the live folder. If it stops half way, the course mixes old and new text and the old text is gone | `packages.ts`, `store.ts` | Upload to a new folder, then switch every course in one transaction | Failing any step leaves the library as it was |
| 4 | High | A course's own page can send data out. The sandbox hides the app's sign-in, but the page can load any address or send its frame to another site, taking practice results with it | `Course.tsx` | Content security policy on the page and on the frame | A hostile test page can't reach the network |
| 5 | High | Practice data is saved unchecked. A finished time such as `1e300` makes `toISOString` throw. A page that sends empty results erases saved ones, and size is unlimited | `Course.tsx`, `sync.ts`, `store.ts` | Check type, shape and size before saving; refuse a save that drops results | Malformed messages change nothing |
| 6 | Medium | `course:reset` erases a course's progress on the page's word alone, with no way back | `Course.tsx` | Offer Undo in the app | Undo brings lessons and results back |
| 7 | Medium | An import doesn't say what will change. The owner can't see that a lesson edited in the app is about to be replaced | `Manage.tsx`, `packages.ts` | Preview of new, changed and removed lessons, and of edits | The preview matches the result |
| 8 | Medium | The app has no content security policy, so any script injection would have full use of the sign-in | `index.html`, `vite.config.ts` | Policy added to the built site | The built site runs with no policy errors |
| 9 | Medium | A forgotten password can only be fixed in the Supabase dashboard | `SignIn.tsx` | Password recovery by email | Recovery link leads to a new password |
| 10 | Medium | No second sign-in step | `SignIn.tsx`, migration | Optional authenticator app, enforced by the database | A password-only session reads nothing once it is on |
| 11 | Medium | A backup is made from what this browser last loaded, which can be older than another device's changes | `store.ts` | Read everything again first | A change on a second device is in the backup |
| 12 | Medium | File lists stop at 1,000 names in a folder. A larger course would be backed up, or deleted, only in part | `store.ts` | Read the list in pages | 1,001 files are all listed |
| 13 | Medium | Removed courses are in `my-data.json` without their files | `store.ts` | Include them | A removed course can be restored and put back |
| 14 | Low | An outline source without a valid date shows "Invalid Date" | `Course.tsx` | Leave the date out | No date, no text |
| 15 | Low | Saving a new lesson file lists the outline's fields by hand, so a field added later would be lost | `Course.tsx`, `Manage.tsx` | Carry over fields that aren't being edited | New fields survive both kinds of edit |
| 16 | Low | Browser tests existed only outside the repository, so their results can't be repeated | `tests/` | Add them, with a real Postgres for the access rules | One command runs them |
| 17 | Low | Leaked password protection is off in Supabase | Dashboard | The owner turns it on. It may need a paid plan | Supabase's advisor is quiet |

## Outcome

Added after the work, on 30 December 2026. The findings above are as first written.

| # | Outcome |
|---|---|
| 1, 2, 3, 6, 7, 8, 11, 12, 13, 14, 15, 16 | Fixed, with tests. 14 and 15 are covered only through the pages that use them |
| 4 | Fixed for loading, sending and leaving the frame. WebRTC and connection hints can't be blocked reliably. See the [security review](SECURITY-REVIEW.md) |
| 5 | Fixed, with one change: a save that clears results isn't refused, because the page's own reset looks the same. It can be undone instead |
| 9, 10 | Built. Tested with a stand-in for Supabase's sign-in, not the hosted one |
| 17 | Open. Only the owner can change it |

Found during the work: a backup could hold a lesson's old text if another device had changed it after this one read it. Fixed, with a test.

## Outdated documentation

| Where | Says | Actually |
|---|---|---|
| `PRODUCT.md` | "Initial library, and nothing else": ten courses | Also Udemy Picks, with 23 courses and practice exam sets |
| `PRODUCT.md` | Where no outline exists, a course stays an empty shell | All ten certifications have an official outline and text for every lesson |
| `PRODUCT.md` | CCAO-F content is `../index.html` | It is in `courses/certifications/claude-cert/ccao-f/` |
| `docs/design/UX-DECISIONS.md` | Only CCAO-F has lesson text | 172 lessons were added to the other nine on 30 December 2026, making 193 |
| `docs/design/UX-DECISIONS.md` | Udemy links aren't described for lessons | A Udemy course can be linked to a course, module or lesson |
| `docs/design/redesign/REPORT.md` | Nine courses have no lesson text | True on its date. It is a dated record, so it stays as written |

## What is sound and should stay
- Row level security is on for all ten tables, limited to the owner, for signed-in users only. Anonymous visitors have no rights on any table. The file bucket is private and limited by user folder.
- Composite keys `(id, user_id)` stop a row pointing at someone else's course.
- Only the publishable key is in the code.
- Lessons, notes, bookmarks and practice are queued in the browser until the database confirms them. Course state uses a revision number, so two devices don't overwrite each other.
- The practice frame has no `allow-same-origin`, so it can't read the app's storage, page or sign-in.

## Design of the changes

**Database.** One new migration that only adds: content versions, study tables, transaction functions, and a rule for two-step sign-in. No existing column or row changes. The app must keep working if the site is published before the migration is run.

**Backup and restore.** Format 2 is the same zip with a `backup.json` of counts and checksums. Restoring gives every record a new id unless it matches one already there, by id or by what it is (a course by its short name, a path by its title). Existing records always win. Files are uploaded first, to folders nothing points at; then one database function adds every row or none. After a failure the uploaded files are removed and the restore can be run again.

**Imports.** Each import writes a complete new folder for the course. One function then stores the old outline as an earlier version and switches to the new one, for all chosen courses together. Earlier versions can be brought back.

**Course pages.** They load through a small page of the site's own that has a strict policy, and the app's policy limits where a frame can go. Messages are checked by one tested function.

**Study tools.** Today's objectives on the dashboard; a Revision page for lessons due, weak topics and past sessions. They use only what was recorded. There are no streaks or scores, in line with `DESIGN.md`.

## Out of scope
- No redesign, no change to colours, type or the package format's existing fields.
- Nothing is published, and the live database isn't changed, until the owner approves.
