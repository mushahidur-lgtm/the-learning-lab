# Redesign report

29 December 2026, branch `redesign/premium-learning`, compared with commit `28edf81`.

## 1. Original audit
In [AUDIT.md](AUDIT.md): every page, what it does, its problems, and what was to be left alone.

## 2. Design system
[DESIGN.md](../DESIGN.md), [DESIGN-TOKENS.md](../DESIGN-TOKENS.md), [COMPONENT-GUIDELINES.md](../COMPONENT-GUIDELINES.md), [RESPONSIVE-GUIDELINES.md](../RESPONSIVE-GUIDELINES.md). Values are in `src/tokens.css`.

Skills used: frontend-design, ui-ux-pro-max and Impeccable. ui-ux-pro-max suggested a purple palette, which the brief overrules. Impeccable's separate reviewer agents were not run; the review was done by the same author.

## 3. Redesigned pages
| Page | What changed |
|---|---|
| Dashboard | Greeting, the lesson to continue, library by category, recent activity, finished work, bookmarks, notes |
| Library | Search with icon, filter, sort, bordered groups, actions at the top |
| Course overview | Title first, an "Up next" panel with progress, exam weights, modules as lists, objectives and source at the side |
| Lesson | 700 px column, outline with completion marks, section list, highlighted rules, labelled notes, new code and table styles |
| Study guide, Notes, Bookmarks, Paths, Settings, Organise, Add, Edit, Sign in, not found, empty states | Moved to the shared header, panels and fields |
| Practice (CCAO-F) | Same colours, type and shapes. Styles only |

Screenshots, original on the left: [dashboard](screenshots/dashboard-1440.jpg), [library](screenshots/library-1440.jpg), [overview](screenshots/overview-1440.jpg), [lesson](screenshots/lesson-1440.jpg), [Practice](screenshots/practice-1440.jpg). Phone: [before](screenshots/phone-before.jpg), [after](screenshots/phone-after.jpg). [Dark theme](screenshots/dark-after.jpg). They show test data, not the real account.

## 4. Files
- New: `src/tokens.css`, `src/theme.ts`, `tests/theme.test.ts`, this folder.
- Rewritten: `src/styles.css`, and the Dashboard in `src/Study.tsx`.
- Changed: `index.html`, `src/main.tsx`, `App`, `Sidebar`, `Library`, `Study`, `Course`, `Quiz`, `Manage`, `Account`, `SignIn`, `ui`, `model.ts`, `tests/model.test.ts`, the CCAO-F `index.html`, `PRODUCT.md` and the design docs.
- Packages: JetBrains Mono font added, Inter Tight removed.
- Not touched: `db.ts`, `store.ts`, `sync.ts`, `packages.ts`, `zip.ts`, the database migration and the publishing workflow.

## 5. Component architecture
- `PageHead`, `Tick`, `Brand` and `Status` replace markup that was repeated on each page.
- `activity()`, `finished()` and `callouts()` are plain functions in `model.ts` with tests. The dashboard makes no extra requests.
- `theme.ts` holds the light, dark or device choice, and passes it to the Practice page.

## 6. Functionality preserved
One script of 24 tasks ran in a real browser against the original and the redesign, on a stand-in database. Both pass all 24: resume, mark done and undo, previous, skip, contents, notes, bookmarks, search, filter, sort, paths, organise with undo, add, edit and remove a course, unsaved drafts, lesson text, Udemy, quiz, Practice, sign-out and sign-in, offline queue, sidebar, phone menu with Back, keyboard skip link, unknown pages. The redesign also passes one for the new Appearance setting.

The Practice page's markup and scripts are byte-identical to before.

## 7. Responsive results
21 page states at 1440, 1280, 1024, 768, 390 and 360 px: no sideways overflow, no clipped text or controls, no console errors. The lesson column is 700 px at 1280 and above, 685 at 1024 and 689 at 768. Between 901 and about 1020 px it is narrower than the brief's 680. On touch screens every control is at least 44 px high, except links inside a sentence.

## 8. Accessibility
- axe-core with the WCAG 2.2 A and AA rules: no problems on all 21 states at all six widths in light, and at 1440 and 390 in dark.
- Fixed two older problems: Remove buttons in Paths whose spoken name didn't match the label, and wide tables that couldn't be scrolled by keyboard.
- Automatic checks find only some problems. No screen reader was used.

## 9. Build and tests
| Check | Result |
|---|---|
| TypeScript | Pass |
| `npm test` | 26 of 26 (22 before, 4 new) |
| Production build | Pass, with the same warning as before about one file over 500 kB |
| ESLint | 0 errors, 0 warnings in 20 files. The project has no ESLint setup, so it was run from outside with the TypeScript and React Hooks rules |
| Build under `/the-learning-lab/`, served as GitHub Pages does | Direct links load; signed out, every address shows Sign in and no courses |
| Supabase, read only | Row Level Security on for all 10 tables, for signed-in users only |
| Keys in source or build | No secret keys |

## 10. Remaining issues
- **Practice keeps its old look on the live site** until the CCAO-F package is imported again under Add course. Import keeps progress, but replaces lesson files, including any edited in the app.
- Signing in and saving were tested on the stand-in database, not with the redesign on the real account.
- Checked in Chromium only, not Safari, Firefox or a physical phone.
- Supabase recommends turning on [leaked password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection). Not changed.
- The main script is over 500 kB before compression, 151 kB after.
- Nine courses have outlines but no lesson text.

## 11. Possible next steps
- Use the labelled notes in the CCAO-F lessons.
- Syntax colouring and a copy button, once lessons contain code.
- Add ESLint to the project and the publishing workflow.
