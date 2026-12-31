# Changelog

## Next release

### Added
- **Tutor page:** pick a course or one part of it, and copy instructions that make Claude teach it to you with questions. The session runs in Claude, not in this site.

### Removed
- **Notes and bookmarks**, at the owner's request: both pages, the note box and the Bookmark button in lessons, and their lists on the dashboard. What was saved stays in the account and in backups.

### For developers
- A Socratic tutor skill for Claude Code, in `.claude/skills/`.

## 31 December 2026: production readiness

### Added
- **A password on a backup**, if you want one. Without it nobody can open the file.

### Fixed
- Text typed while the app was reading the library could be lost.
- A note written on two devices keeps both texts. The later one used to replace the other.

### Security
- Every file in a package or backup has its name, type and size checked. What can't be used is named and left out.
- Asking for a password link gives the same answer for every address.

### For developers
- The site is published only after the types, unit tests and browser tests have passed.
- `VITE_SUPABASE_URL` needs `VITE_SUPABASE_KEY` beside it.
- The two migration files have the names the live database uses. A third, which limits file types, is optional and hasn't been run.

## 31 December 2026: frame fix

### Added
- **Sign out on all devices**, in Settings.

### Security
- The frame for course pages works only inside the app. Until now another website could load it and run its own page there. Sign out on all devices once, to end older sign-ins.

## 30 December 2026: engineering review

### Needs a database update
`supabase/migrations/20261231043611_recovery_and_study.sql`. It only adds. Existing rows stay as they are.

### Added
- **Restore a backup**, with a preview, a report, and all or nothing. Backups now have a format number, counts and checksums, and include removed courses' files.
- **Import preview:** new, changed and removed lessons, lessons you edited in the app, and a choice per course. Unchanged courses are skipped.
- **Earlier versions** of a course, kept at each import and usable again from Edit course.
- **Revision page:** finished lessons come back after 3 days, then 7, 21, 60 and 120. It also lists topics that need more work and past study sessions.
- **Today** on the dashboard: your own objectives, and a link when lessons are due.
- **Text checked:** the date and result of your last check of a course's text, in Edit course.
- **Forgot your password**, change password, and optional two-step sign-in.
- Undo after a course's practice page is reset.
- Tests with a real Postgres, and browser tests (`npm run test:e2e`).

### Changed
- Course pages run under a strict policy that blocks loading and sending over the web, and everything they send is checked.
- The published site has a content security policy.
- An import uploads to a new folder and switches all courses together, so a failure changes nothing.
- A backup reads everything again first, so it has changes from other devices.
- `src/db.ts` takes the project's address and key from `src/project.ts`.

### Fixed
- "Invalid Date" for an outline source without a date.
- File lists stopped at 1,000 files.
- Editing a course dropped outline fields the form didn't know.
- A damaged finished time from a practice page could stop saving.
- Changes waiting in the browser are kept when two-step sign-in is turned on from another device.
