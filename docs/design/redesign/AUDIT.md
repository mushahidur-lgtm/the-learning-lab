# Audit before the redesign

Done 29 December 2026 on commit `28edf81`, before any interface code changed. Pages were read in the source and rendered at 1440 and 390 px against a stand-in database.

## 1. Pages
| Address | Page | What you can do there |
|---|---|---|
| (signed out) | Sign in | Email and password; named errors |
| `/` | Dashboard | Resume, practise, open other courses, next course in each path, latest notes and bookmarks |
| `/library` | Course Library | Search, filter by category, sort; all three kept in the address |
| `/c/:id` | Course overview | Resume, jump to a module, open a lesson, Udemy links |
| `/c/:id/guide` | Study guide | Read and edit Markdown |
| `/c/:id/l/:lesson` | Lesson | Read, edit, bookmark, note, mark done or not done, previous, next, skip, contents |
| `/c/:id/practice` | Interactive course page | Runs the package's own page in a sandboxed frame |
| `/c/:id/edit` | Edit course | Details, modules, lessons, order, remove; keeps a draft |
| `/paths` | Learning Paths | Add, order, remove courses; delete a path |
| `/notes`, `/bookmarks` | My Notes, Bookmarks | Search notes; remove bookmarks |
| `/organise`, `/add` | Organise, Add course | Rename, move, sort, remove; add by hand or import packages |
| `/settings` | Settings | Sign out, download data, import progress, put back or delete removed items |

## 2. Functionality to preserve
- Supabase email sign-in. No sign-up page, on purpose.
- Study changes show at once, queue in the browser, and retry until the database confirms them. Two devices are reconciled in `sync.ts`.
- Sandboxed Practice page and its `course:*` messages.
- Undo after removing, a named confirmation before permanent deletion.
- Drawers are history entries, so Back closes them. Focus moves to the page after navigation.
- `BASE_PATH` and the `404.html` copy, which GitHub Pages routing depends on.

## 3. Components
`ui.tsx`: Icon, WeightRule, WeightChart, Drawer. `forms.tsx`: Field, Pick, Order, Confirm, useAction. `Library.tsx`: CourseRow. `Course.tsx`: Outline, Prose, Toc, EditText. `Quiz.tsx`, `Udemy.tsx`, `Sidebar.tsx`.

## 4. Data and security
Ten tables, each with row level security limited to the owner; composite keys stop a row pointing at someone else's course. Files are in a private bucket, by user folder. The only key in the frontend is Supabase's publishable one. **Nothing here needs to change for the redesign.**

## 5. Design problems
1. Page titles run from 50 to 148 px, so the heading outweighs the work. The course overview spends most of a screen on the code.
2. The dashboard's heading is a lesson title. It doesn't say where you are or why.
3. Full-width black rules, row rules and red marks compete. Everything has the same weight.
4. Red means "you are here", "error" and "link" at once.
5. Navigation has no icons, and the collapsed sidebar is empty: folding it removes navigation instead of compacting it.
6. The tree repeats every course under six main links, so the sidebar is as tall as the page.
7. Finished lessons are 11 px black squares, easily read as checkboxes.
8. On the overview, objectives and prerequisites push the modules down.
9. The dashboard doesn't show recently finished lessons, finished domains or the library, although the data exists.
10. Lesson text has one visual treatment for a key rule and none for tips, warnings or examples.
11. The system monospace changes with the device.

## 6. Redesign
Tokens, shell, sidebar, dashboard, library, overview, lesson, outline, quiz, notes, bookmarks, paths, forms, settings, sign-in, and the look of the CCAO-F Practice page.

## 7. Leave alone
`store.ts`, `sync.ts`, `packages.ts`, `db.ts`, `zip.ts`, the migration, the deploy workflow, the Practice page's scoring and saving, and the Udemy, drawer, undo and draft behaviour. The **weight rule** (a bar split by real exam domains) is restyled, not replaced: it is the product's own idea.

## 8. Risks
| Risk | Handling |
|---|---|
| Practice pages are stored in Supabase, not in the site, so a new look for CCAO-F needs a re-import | Change the package in `courses/`; say so in the report. Its scoring code stays untouched |
| `PRODUCT.md` names the Swiss style and red palette as binding | The new brief replaces it; update the file |
| The app followed the device's dark theme; the new palette is light only | Light by default, with a derived dark theme as a choice in Settings |
| Class names are shared between pages | Restyle everything together and check every page |
| Automated tests cover logic, not pages | Drive every page in a browser with a stand-in database |
| There is no ESLint setup | Run it from outside the project |
