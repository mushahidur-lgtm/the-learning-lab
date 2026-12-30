# UX decisions

Sources: ui-ux-pro-max searches, frontend-design, Impeccable, and the owner's brief.

| Decision | Reason |
|---|---|
| Rows, not cards, in the library | The task is comparing and finding, and the brief rules out card grids |
| Breadcrumb inside courses | The hierarchy is three levels deep |
| Outline separate from the sidebar | The library tree and one course's lessons answer different questions |
| Text limited to about 70 characters a line | Reading comfort |
| Undo for moves, named confirmation for permanent deletion | Routine "Are you sure?" prompts get clicked through |
| Buttons instead of dragging | They work with keyboard and touch, and the lists are short |
| Every view has its own address | Back works, and any lesson can be reopened |
| Light by default; dark, or matching the device, in Settings | The brief fixes a light palette. The dark theme was approved earlier, so it stays as a choice, kept in this browser |
| The app tells a course's own page which theme to use | The frame only sees the device's setting, so a dark device showed a dark page inside a light app |
| No name in the dashboard greeting | The account has only an email address, and a name guessed from it could be wrong |
| Finished modules get a tick, finished courses a gold medal | Gold is kept for the rarer achievement |
| Resume opens the lesson last opened, then what follows it | People continue where they stopped, not at the first gap |
| Search, group and sort live in the address; an open drawer is a history entry | Back returns to the same view, and closes a drawer before leaving a page |
| Courses without notes say "Outline only" and lead with the official guide | "Start" promised lessons that don't exist |
| Skipped mock questions don't lower mastery | Leaving a question blank says nothing about knowing it. They still count as wrong in the score |
| One account, no sign-up page | Only the owner uses it |

## Rejected suggestions
- ui-ux-pro-max suggested claymorphism, Baloo 2 and a purple palette, then a Fira Code dashboard. Both conflict with the owner's palette.
- Impeccable warns that Inter is overused. The brief names it, so it stays.
- Its other warnings are followed: no uppercase labels, no stripe down one side of a box, no cards inside cards, no monospaced labels, no gradients.
- Syntax colouring and copy buttons for code: the brief asks to keep them if they exist. They never did, so they weren't added.

## Technical consequences
- **Interactive courses** run in a sandboxed frame without access to the shell or its sign-in. They save progress by sending messages to the shell, so a package cannot read notes or other courses.
- **Existing CCAO-F progress** is stored by the browser for the old page's address only, so it will not appear at a new address by itself. It needs an export on the old page and an import in the new one.
- **Course files** must not sit on a public web address if they are meant to be private. They go in private storage behind sign-in.

## Exam outline sources (checked 29 December 2026)
| Course | Source | State |
|---|---|---|
| CCAO-F 1.1, CCDV-F 1.1, CCAR-F 1.2, CCAR-P 1.1, CCDV-P 1.0 | Official exam guide PDFs. Each course's `course.json` holds its link | Domains, weights and skills read from the PDF |
| AI-901, AI-103, AI-200, AI-300, AB-100 | https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ followed by the code | Domains and weights read on the page |

Only CCAO-F has lesson text. The other nine have the official outline, with no study notes yet.

## How an interactive course saves

The page runs in a sandboxed frame with no access to the app, its storage or the sign-in. It posts `course:ready` and `course:save`; the app replies with `course:load`, which can name a `lesson` to practise and says where the reader is (`at`), so both suggest the same next lesson. It can also post `course:open` with a lesson to read in the app, and `course:reset` to clear the course. `P.read` in that data is the list of finished lessons, so lessons and practice always agree. The page can only add to it: a lesson missing from a save stays finished, because the page may be older than what another device saved. Only Mark as not done on the lesson, or `course:reset`, takes one away. Opened by itself, the page saves in the browser as before.

When results also came from another device, the page gets a second `course:load` marked `merge`. It combines both and saves the result. Lessons finished elsewhere while the page is open are sent the same way.

The page is downloaded from private storage and opened from a local copy, so files beside it won't load. An interactive page has to hold everything it needs, and mustn't change its own address to switch sections, because some browsers block that.

## How data is kept
- Tables, access rules and the private file store are in `supabase/migrations/`. Every row and file belongs to one user, and only that user can read or change it.
- Lessons, notes, bookmarks and practice are kept in this browser until the database confirms them, so a lost connection loses nothing. Changes to the library itself need a connection.
- Each finished lesson is its own row, so two devices can't overwrite each other's. If the same note is edited on two devices, the later save wins.
- Removing hides a category or course until it is put back or deleted for good in Settings.
- Supabase can serve an old copy of a file after a save, so every download gets its own address.
- Download my data makes a zip: `my-data.json`, plus a `courses` folder with the files of every course in the library, which Add course can import again. Files of removed courses are left out. Progress and notes in the json can't be imported yet.
- `courses/` holds the original packages. They are imported through the app and aren't part of the built site.

## What a lesson can hold
Videos, external resources, exercises and code go in the lesson's Markdown. Videos and resources are links that open in a new tab; nothing is embedded. Quizzes are code blocks marked `quiz`. A quote is a highlighted rule; one that starts with `[!TIP]`, `[!WARNING]`, `[!EXAMPLE]` or `[!IMPORTANT]` is a labelled note of that kind.

## Web host
GitHub Pages, built and published by `.github/workflows/pages.yml` on every push to `main`. The site sits under the repository's name, so the build sets `BASE_PATH`. `404.html` is a copy of the page, so a link to a lesson opens.
