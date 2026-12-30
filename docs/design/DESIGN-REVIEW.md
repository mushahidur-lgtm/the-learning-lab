# Design review

The final review, Phase 5, is at the end.

## Phase 3

29 December 2026. Method: two independent reviewers (one judged design and usability, one gathered detector and browser evidence), plus a measured audit.

**Score before fixes: 23 of 40** (Nielsen's ten heuristics). Phase 5 scored it again.

| Heuristic | Score | Heuristic | Score |
|---|---|---|---|
| Status visible | 2 | Recognition over recall | 3 |
| Matches the real world | 3 | Flexibility | 1 |
| Control and freedom | 2 | Minimal design | 3 |
| Consistency | 2 | Error recovery | 3 |
| Error prevention | 2 | Help | 2 |

**Verdict:** the course screens belong to this product, mainly because of the weight rule. The sidebar and practice page were more generic. The visual direction was sound; most faults were in behaviour.

## Major findings, all fixed

| Finding | Fix |
|---|---|
| Resume went to the first unfinished lesson | Remembers the lesson last opened |
| Nine courses without notes looked the same as CCAO-F | "Outline only", and the official guide is the main action |
| No way to move on without marking a lesson done | Skip for now |
| A mock exam couldn't be left, and a blank one wiped mastery | Leave button with a warning; skipped questions keep their mastery |
| Practice reset erased finished lessons without saying so | The button names what will be lost |
| Practice repeated the lessons, and lessons didn't link to their questions | One set of lessons; "Practise this lesson" |
| One broken course file stopped the whole library | The others load, and the broken one is named with Try again |
| A damaged progress record blanked the app | Damaged records are ignored |
| A failed save was silent | A message says progress isn't being saved |

## Smaller findings fixed
Module and course completion messages, search without hyphens ("ccaof"), Back closing drawers, active tab and breadcrumb links in lessons, filters and sidebar state kept, a key for the bars and full text labels, matching margins in practice, focus after Clear and Undo, bars in high contrast mode, a message when practice doesn't load, 44 px touch targets, wrapping, "1 course", scroll position when a mock starts, "Later" beside unbuilt pages.

## Measured results

| Check | Result |
|---|---|
| axe-core, 13 views, light and dark, 1440 and 375 | 0 violations |
| Overflow at 1440, 1024, 768, 375, sidebar open and closed, light and dark | None in 48 views |
| Reflow at 320 px, short screens, WCAG text spacing | No cut text |
| Keyboard | Every stop has a visible, uncovered ring |
| Reduced motion | Nothing animates |
| Behaviour checks in Chrome | 47 of 47, including the original page opened by itself |
| Slow phone, library: main content visible | 3.6 s before, 1.8 s after |
| Slow phone, lesson: main content visible | About the same, near 3 s (one run each). Layout shift rose from 0.001 to 0.034, under the 0.1 limit |
| Impeccable detector | No defects in `src/` or on the running pages. It flags Inter as overused; the brief asks for this style |

## Not changed
- Search doesn't look inside lesson titles, and there are no keyboard shortcuts beyond the browser's own. Worth deciding once notes and bookmarks exist.
- Practice on a phone still has two rows of navigation above and one below, less than before.

## After Phase 4
Signed in, against a stand-in for the database: no axe violations on 16 views in light and dark at 1440 and 375 px, and no sideways scrolling at 320 px or with wide text spacing. On a slow phone the library shows in 2.4 to 3.7 s (1.8 s before sign-in existed) and a lesson in 3.4 to 6.5 s, over three runs. Layout shift is 0.057.

On the real project, in the app's built-in browser: import, lesson editing, notes, bookmarks, practice, reordering, remove, undo and delete for good all work. That pass found and fixed three faults: old lesson text after an edit, practice tabs that didn't respond, and an Undo message out of view on a scrolled page.

## Phase 5, final review
Two new independent reviewers, on the finished app: one scored the design without seeing earlier scores, one only measured.

**Score: 28 of 40, up from 23.** It was given before the fixes below and hasn't been repeated since.

| Heuristic | Score | Heuristic | Score |
|---|---|---|---|
| Status visible | 3 | Recognition over recall | 3 |
| Matches the real world | 3 | Flexibility | 2 |
| Control and freedom | 3 | Minimal design | 3 |
| Consistency | 3 | Error recovery | 3 |
| Error prevention | 2 | Help | 3 |

**Verdict:** not generic. The poster-size exam codes and the bars split by exam weight belong to this product. The reviewer passed all seven acceptance criteria it judged (1 to 5, 8 and 9), with reservations about the folded sidebar at 1024 px and consistency. Both are among the fixes.

| Finding | Fix |
|---|---|
| Major: pressing Enter twice deleted a course for good | The confirmation focuses Keep |
| Major: leaving Edit course lost every change | A draft is kept, and it says so |
| A failed save in Organise could be off screen | The message stays in view |
| Practice suggested a different next lesson from the dashboard | Both follow the same rule |
| At 1024 px the sidebar was only an icon | Open by default, folded in lessons |
| The dashboard looked like the course page | The lesson to resume is the headline |
| Practice used a grid of cards | Ruled rows |
| Duplicate course codes, weak first step in an empty library, note search missed titles | Fixed |
| Phones hid course descriptions, and the library didn't name the main category | Both shown |
| Very long names caused sideways scrolling | They shrink or wrap |
| The data download left out lesson files | A zip with the files too; its courses import again |
| Focus ring clipped on the phone lesson bar, tight rows, library rows off the grid by up to 8 px, selection contrast | Fixed |

| Check after the fixes | Result |
|---|---|
| Flows in Chrome, one of them in Edge | 66 of 66 |
| axe-core, 16 views, light and dark, 1440 and 375 | 0 violations |
| 320 px, 200% zoom, wide text spacing, long names at five widths | No sideways scrolling |
| Keyboard only | Every stop visible; a lesson can be studied and noted without a mouse |
| Slow phone, measured before the last fixes | Library 2.3 s, lesson 4.6 s, layout shift 0.057 |
| 300 courses | Search keeps up with typing |
| Real project | Import, Udemy links, paths and a lost connection all work |
| Impeccable detector | Only tight rows in Organise, since fixed on phones; not repeated |

The measuring reviewer saw three 409 replies when several windows opened a lesson at once on a new account. The app expects these: it reads the saved copy and combines the two.

### Left as it is
- No keyboard shortcuts or bulk actions.
- Filters, the course page's buttons and the bars split by exam weight don't sit on the 12 columns. The page edges and library rows do on desktop.

## Not tested
A real screen reader, a physical phone or tablet, Firefox and Safari.
