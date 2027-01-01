# UX decisions

Sources: ui-ux-pro-max searches, frontend-design, Impeccable, and the owner's brief.

| Decision | Reason |
|---|---|
| Books on shelves in the library | The owner's brief. Names are written across the spine and never cut, so finding a course stays easy |
| All books the same height | Random heights looked like a chart and meant nothing |
| Courses in progress take a line each on the dashboard | Their books stand on the shelf right below |
| Breadcrumb inside courses | The hierarchy is three levels deep |
| Outline separate from the sidebar | The library tree and one course's lessons answer different questions |
| Text limited to about 70 characters a line | Reading comfort |
| Undo for moves, named confirmation for permanent deletion | Routine "Are you sure?" prompts get clicked through |
| Buttons instead of dragging | They work with keyboard and touch, and the lists are short |
| Every view has its own address | Back works, and any lesson can be reopened |
| Light by default; dark, or matching the device, in Settings | The brief starts from moonlight. The dark theme is the same library at night, as a choice kept in this browser |
| The app tells a course's own page which theme to use | The frame only sees the device's setting, so a dark device showed a dark page inside a light app |
| No name in the dashboard greeting | The account has only an email address, and a name guessed from it could be wrong |
| Finished modules get a tick, finished courses a gold spark | The book is gold from end to end by then, and the spark says so at a glance |
| A course is celebrated once in each browser | The second time it would only be in the way |
| Pip's lines stay when Pip is hidden | They say what the page is about |
| Resume opens the lesson last opened, then what follows it | People continue where they stopped, not at the first gap |
| Search, group and sort live in the address; an open drawer is a history entry | Back returns to the same view, and closes a drawer before leaving a page |
| Courses without notes say "Outline only" and lead with the official guide | "Start" promised lessons that don't exist |
| Skipped mock questions don't lower mastery | Leaving a question blank says nothing about knowing it. They still count as wrong in the score |
| One account, no sign-up page | Only the owner uses it |
| An import shows its changes before it makes them | Replaced text was the one loss the app gave no warning of |
| A restore never overwrites, even an older note | The owner can delete and restore again. An overwritten note is gone |
| Revision is one quiet line on the dashboard and a page of its own | Resuming comes first, and a queue of dates would push it down |
| Two answers in revision, not a scale | Knew it or not is all the next date needs |
| Weak topics say why they are listed | A bare label would look like a verdict |
| No streaks, totals or targets for study time | They don't help decide what to do next |
| Resetting practice can be undone | The page's word alone shouldn't cost months of answers |

## Rejected suggestions
- Two other designs were made for the owl brief: an open book in lamplight, and a card catalogue. The dark theme and the stamped dates in Revision come from them.
- Caprasimo for headings: its 3 looks like a 5, so AI-103 read as AI-105.
- Warnings that are followed: no uppercase labels, no stripe down one side of a box, no cards inside cards, no monospaced labels.
- Syntax colouring and copy buttons for code: the brief asks to keep them if they exist. They never did, so they weren't added.

## Technical consequences
- **Interactive courses** run in a sandboxed frame without access to the shell or its sign-in, and can't load or send anything over the web. They save progress by sending messages to the shell, so a package cannot read notes or other courses.
- **Existing CCAO-F progress** is stored by the browser for the old page's address only, so it will not appear at a new address by itself. It needs an export on the old page and an import in the new one.
- **Course files** must not sit on a public web address if they are meant to be private. They go in private storage behind sign-in.

## Exam outline sources (checked 29 December 2026)
| Course | Source | State |
|---|---|---|
| CCAO-F 1.1, CCDV-F 1.1, CCAR-F 1.2, CCAR-P 1.1, CCDV-P 1.0 | Official exam guide PDFs. Each course's `course.json` holds its link | Domains, weights and skills read from the PDF |
| AI-901, AI-103, AI-200, AI-300, AB-100 | https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ followed by the code | Domains and weights read on the page |

All ten have lesson text: 193 lessons, of which 21 are CCAO-F's. The other 172 were added on 30 December 2026. They are study notes written from the official outlines, not official material. Udemy Picks holds 23 more entries, one for each Udemy course or practice exam set. A Udemy course can be linked to a course, a module or a lesson, and always opens on Udemy.

## How an interactive course saves

The page runs in a sandboxed frame with no access to the app, its storage or the sign-in. It posts `course:ready` and `course:save`; the app replies with `course:load`, which can name a `lesson` to practise and says where the reader is (`at`), so both suggest the same next lesson. It can also post `course:open` with a lesson to read in the app, and `course:reset` to clear the course. `P.read` in that data is the list of finished lessons, so lessons and practice always agree. The page can only add to it: a lesson missing from a save stays finished, because the page may be older than what another device saved. Only Mark as not done on the lesson, or `course:reset`, takes one away. Opened by itself, the page saves in the browser as before.

When results also came from another device, the page gets a second `course:load` marked `merge`. It combines both and saves the result. Lessons finished elsewhere while the page is open are sent the same way.

The page is downloaded from private storage and written into `public/frame.html`, whose policy lets it run its own code and load nothing. An interactive page has to hold everything it needs, and mustn't change its own address to switch sections, because some browsers block that. Links to web fonts are taken out, and the app's copy of Inter is put in.

Every message is checked in `src/practice.ts`: a known type, a lesson the course has, results in the expected form, up to 500,000 bytes. A refused message changes nothing and shows a notice. Question ids start with the lesson's id (`s1-4`), which is how weak topics find their lesson.

## How data is kept
- Tables, access rules and the private file store are in `supabase/migrations/`. Every row and file belongs to one user, and only that user can read or change it.
- Lessons, practice, revision ratings and study sessions are kept in this browser until the database confirms them, so a lost connection loses nothing. Objectives and changes to the library need a connection.
- Each finished lesson is its own row, so two devices can't overwrite each other's.
- Removing hides a category or course until it is put back or deleted for good in Settings.
- Supabase can serve an old copy of a file after a save, so every download gets its own address.
- Download a backup makes a zip that can be restored in Settings. What it holds, and its limits, are in [Backup and restore](../BACKUP-AND-RESTORE.md).
- Each import after a course's first writes a new folder in the file store. The course switches to it in one step, and the version before is kept.
- `courses/` holds the original packages. They are imported through the app and aren't part of the built site.

## What a lesson can hold
Videos, external resources, exercises and code go in the lesson's Markdown. Videos and resources are links that open in a new tab; nothing is embedded. Quizzes are code blocks marked `quiz`. A quote is a highlighted rule; one that starts with `[!TIP]`, `[!WARNING]`, `[!EXAMPLE]` or `[!IMPORTANT]` is a labelled note of that kind.

## Web host
GitHub Pages, built and published by `.github/workflows/pages.yml` on every push to `main`. The site sits under the repository's name, so the build sets `BASE_PATH`. `404.html` is a copy of the page, so a link to a lesson opens.
