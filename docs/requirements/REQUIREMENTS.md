# The Learning Lab: requirements

Version 1.0, 31 December 2026. Written down after the site was built, from [PRODUCT.md](../../PRODUCT.md), the owner's instructions kept there, and the code. The priorities are the writer's reading of them, not a decision by the owner.

## 1. Purpose

The owner is studying for professional AI certifications, on a computer, a tablet and a phone. The site succeeds when they can open it, resume the right lesson at once, and add a course without touching the code.

**It is not** a source of official exam facts, a prediction of passing, a course shop, or a service for other people.

## 2. Who it is for

| Person | Needs |
|---|---|
| The owner | To study, revise and change the library |
| Someone helping with the code | To run it, test it and publish it without risk to real data |

There is one account. No sign-up, no roles, no sharing.

## 3. Evidence behind the content

| Source | Used for | Limit |
|---|---|---|
| Official exam guides from Anthropic (five) | Domains, weights and lesson titles of the Claude courses | Checked on 29 and 30 December 2026. Guides change |
| Microsoft's study guides (five) | The same for the Microsoft courses. Weights are ranges | Checked on 30 December 2026 |
| Product documentation | The lesson summaries | Features change often. No second person has checked the text |
| The owner's own answers and ratings | Weak topics and revision | Practice answers exist for CCAO-F, CCDV-F, CCAR-F, CCDV-P, AI-901, AI-103, AI-200, AI-300 and AB-100 only |

The gaps between revisions (3, 7, 21, 60 and 120 days) were chosen for this site. They aren't taken from a study.

## 4. Main journeys

| Route | From start to finish |
|---|---|
| Study | Dashboard, resume, read, mark done, next lesson |
| Revise | Due lesson, recall, open, rate, new date |
| Practise | Questions, explanation, drills, mock exam, missed questions |
| Change the library | Choose a package, preview, import, go back if needed |
| Keep safe | Backup, restore, password, two-step sign-in |

Every screen is in the [navigation tree](../user-guide/SITE_NAVIGATION_TREE.md).

## 5. What it must do

P0: the site has no use or isn't safe without it. P1: part of the agreed product. Tests are files in `tests/`.

| ID | Priority | Requirement | State | Shown by |
|---|---|---|---|---|
| FR01 | P0 | Only the owner can open the library. No sign-up | Built | `schema`, `e2e/manage`, live settings |
| FR02 | P0 | The dashboard offers the right next lesson with one click | Built | `model` |
| FR03 | P0 | Lessons can be read, marked done and undone | Built | `e2e/app` |
| FR04 | P0 | Progress from several devices is combined, never replaced by older data | Built | `sync`, `e2e/app` |
| FR05 | P0 | Study done offline, during loading or on two devices isn't lost | Built | `notes`, `signin`, `e2e/app` |
| FR06 | P0 | Courses are packages of their own, added without changing code | Built | `packages`, `model` |
| FR07 | P0 | An import shows its changes first, and changes everything chosen or nothing | Built | `packages`, `e2e/manage` |
| FR08 | P0 | Importing again keeps notes and progress, and the version before | Built | `packages` |
| FR09 | P0 | A backup the owner can download and restore. A restore never overwrites | Built | `backup`, `e2e/manage` |
| FR10 | P0 | A course's own page can't reach the app, the sign-in or the web | Built, with a small limit in [the audit](../security-audit/02-SECURITY-AUDIT.md) | `e2e/frame`, `practice` |
| FR11 | P1 | Categories can be added, renamed, moved, sorted and removed in the app | Built | Pages opened by `e2e/app`. Changes not tested by themselves |
| FR12 | P1 | CCAO-F practice, scoring and saved results stay as they were | Built | `e2e/practice`, `practice` |
| FR13 | P1 | Revision at growing gaps, and weak topics from real answers only | Built | `revise` |
| FR14 | P1 | Objectives for the day and past sessions, without streaks or scores | Built | `e2e/app`, `revise` |
| FR15 | P1 | Notes and bookmarks for every lesson | **Removed** at the owner's request. Saved ones are kept | `e2e/study` |
| FR16a | P2 | Instructions for a tutor session in Claude, made from a course's outline | Built | `e2e/study` |
| FR16 | P1 | Learning paths | Built | `e2e/study` |
| FR17 | P1 | Udemy courses linked to a course, module or lesson, opened on Udemy | Built | `udemy`, choices only |
| FR18 | P1 | Password recovery, optional two-step sign-in, sign out everywhere | Built | `e2e/manage`, with a stand-in for the hosted service |
| FR19 | P1 | An optional password on a backup | Built | `lock`, `e2e/study` |
| FR20 | P1 | The date and result of the owner's own text check | Built, unused | - |

## 6. Rules

1. Show a number only when it helps decide what to do next. No streaks, scores or targets.
2. Never present an unchecked exam fact as official. Name the source and the date.
3. Never copy protected content from Udemy, and never go around its access.
4. Real records only. No sample courses or made-up progress in the live library.
5. Bring the owner's data along with every change. Never reset it.
6. Nothing that costs money without the owner's approval.

## 7. System and data

React and TypeScript, built by Vite into static files on GitHub Pages. The browser talks straight to Supabase, so the database's own rules are the real protection.

| Data | Where |
|---|---|
| Categories, courses, progress, notes, bookmarks, paths, objectives, sessions, ratings, Udemy links | 14 tables, each row tied to its owner |
| Lesson text and practice pages | A private file store, in the owner's folder |
| Unsent changes, drafts, appearance, folded menu, sign-in | The browser |

The package format is in the [project README](../../README.md#add-a-course), the backup format in [Backup and restore](../BACKUP-AND-RESTORE.md#the-format).

## 8. Safety, privacy and quality

| ID | Requirement | State |
|---|---|---|
| NF01 | Row security on every table, anonymous visitors have no rights | Met, tested and seen live |
| NF02 | No secret key in the repository or the site | Met, searched on 31 December 2026 |
| NF03 | WCAG AA contrast, keyboard use, visible focus, reduced motion | Automated checks pass. No test with a screen reader |
| NF04 | Usable at 1440, 1280, 1024, 768, 390 and 360 px | Met in Chromium. No test on real devices |
| NF05 | The dashboard opens quickly with a large library | Measured before the notes screens were removed: 1.1 s with 2,000 notes and 3,000 sessions |
| NF06 | Publishing only after types, unit tests and browser tests pass | Met since 31 December 2026 |
| NF07 | An address of its own | **Not met.** Two other sites share the browser storage |
| NF08 | Recovery tried in a separate project | **Not met.** The steps are written, nobody has done them |

## 9. Left out on purpose

More accounts, sharing, a phone app, opening the site offline, automatic backups, reminders, and reading anything from Udemy.

## 10. When it counts as finished

- [x] Every P0 requirement is built and has a passing test.
- [x] The published version is the one that was tested.
- [ ] A real password email has been received and used.
- [ ] A backup has been restored into a separate project.
- [ ] The site has been used on a real phone for a week.
- [ ] The [statements to check first](../review/STATEMENTS-TO-CHECK.md) have been compared with the official guides.

The open points are the subject of the [trial plan](../pilot/TRIAL-PLAN.md).

## 11. Open decisions for the owner

| Question | Why it matters |
|---|---|
| An address of its own? | It removes the largest remaining security risk |
| Limit file types in the live store? | Ready, but it changes the live project |
| Practice questions for other certifications? | Weak topics work fully only where questions exist |
| How often should course text be checked? | Exam guides change, and nothing reminds you |
