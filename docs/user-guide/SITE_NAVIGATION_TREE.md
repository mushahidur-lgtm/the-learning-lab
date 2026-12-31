# Site navigation tree

31 December 2026. Every page, its main buttons and its address, read from `src/App.tsx`, `src/Course.tsx` and the pages themselves. Addresses are relative to `https://mushahidur-lgtm.github.io/the-learning-lab`.

## Overview

```mermaid
flowchart TB
  S[Sign in] --> H[Dashboard]
  H --> LIB[Course Library]
  H --> PA[Learning Paths]
  H --> RE[Revision]
  H --> NO[My Notes]
  H --> BO[Bookmarks]
  H --> SE[Settings]
  LIB --> ORG[Organise library]
  LIB --> ADD[Add a course]
  LIB --> C[Course overview]
  C --> G[Study guide]
  C --> L[Lesson]
  C --> P[Practice, CCAO-F only]
  C --> E[Edit course]
```

The complete tree below says the same in text.

## Complete tree

```text
Before signing in
├─ Sign in
│  └─ Forgot your password? → Reset your password → email link → Choose a new password
└─ Enter your code (only with two-step sign-in)

Signed in
├─ Dashboard
│  ├─ Continue learning → Resume lesson, Practice
│  ├─ Today → add, tick or remove an objective, lessons to revise
│  ├─ Also in progress, Next in your paths → course
│  ├─ Your library → course, All courses
│  └─ Recent activity, Finished so far, Latest bookmarks, Latest notes
├─ Course Library
│  ├─ Search, Category, Sort by
│  ├─ Organise library
│  │  ├─ Category → move, Edit (rename, Remove), Add subcategory
│  │  ├─ Subcategory → move, Edit (rename, Inside, Remove), Add course
│  │  └─ Course → move, Edit
│  ├─ Add course
│  │  ├─ By hand → Edit course
│  │  └─ Choose folder → preview → Import
│  └─ Course
│     ├─ Overview
│     │  ├─ Start or Resume lesson
│     │  ├─ Modules → lesson
│     │  ├─ On Udemy → Add Udemy course, Open on Udemy, Add lesson link, Done, Edit
│     │  └─ Edit course
│     │     ├─ Details, objectives, prerequisites, modules, lessons
│     │     ├─ Earlier versions → Use this version
│     │     └─ Remove course
│     ├─ Study guide → Edit text, or Write one
│     ├─ Lesson
│     │  ├─ Bookmark, Edit text or Write this lesson
│     │  ├─ Practise this lesson (CCAO-F only)
│     │  ├─ On Udemy, My note
│     │  ├─ Mark as not done, Knew it, Need more work (when they apply)
│     │  └─ Previous, Skip for now, Mark done and continue
│     └─ Practice (CCAO-F only)
│        ├─ Today → next lesson, exam date, domains, Reset progress
│        ├─ Questions → weakest first, missed, by domain
│        ├─ Drills → four exercises
│        └─ Mock exam → short, full
├─ Learning Paths → New path, Add to path, move, Remove, Delete path
├─ Revision → Due now, Needs more work, Study sessions
├─ My Notes → Search notes, lesson
├─ Bookmarks → lesson, Remove
└─ Settings
   ├─ Appearance
   ├─ Account → Sign out, Sign out on all devices
   ├─ Password and two-step sign-in → Change password, Set up two-step sign-in
   ├─ Your data → Download a backup, Restore a backup
   ├─ Import earlier progress
   └─ Removed → Put back, Delete for good
```

## On every page

| Tool | Where |
|---|---|
| Menu with seven pages and the library tree | On the left. Behind **Menu** on screens up to 900 px wide |
| Fold the menu | The button at the top of the menu. In a lesson it starts folded on screens up to 1500 px |
| Skip to content | The first stop with the Tab key |
| Messages about saving, and **Undo** after removing something | At the top of the page |

## Pages you can reach from several places

| Page | From |
|---|---|
| A lesson | Dashboard, course overview, contents list, Revision, My Notes, Bookmarks |
| A course | Menu, Dashboard, Course Library, Learning Paths |
| Practice | Dashboard, course tabs, a lesson, a finished course |
| Organise library | **Edit** in the menu, the library page, Add a course when there is no category yet |
| Edit course | Overview, Organise library, straight after adding a course by hand |
| Revision | Menu, Dashboard. The rating buttons are also in the lesson itself |

## Addresses

| Address | Page | Extra parts |
|---|---|---|
| `/` | Dashboard | |
| `/library` | Library | `?q=` search, `?group=` category, `?sort=recent` or `?sort=progress` |
| `/organise` | Organise library | |
| `/add` | Add a course | `?group=` the subcategory to start with |
| `/paths` | Learning Paths | |
| `/revision` | Revision | |
| `/notes` | My Notes | |
| `/bookmarks` | Bookmarks | |
| `/settings` | Settings | |
| `/c/<course>` | Course overview | For example `/c/ccao-f` |
| `/c/<course>/guide` | Study guide | |
| `/c/<course>/l/<lesson>` | Lesson | For example `/c/ccao-f/l/s1` |
| `/c/<course>/practice` | Practice | `?lesson=` starts with that lesson's questions |
| `/c/<course>/edit` | Edit course | |
| Anything else | Page not found | |

**No address of their own:** sign in, reset your password, enter your code, choose a new password, the import preview, and the parts of Practice. Signed out, every address shows the sign-in page, and the page you asked for opens after signing in.

GitHub Pages answers every address except `/` with status 404 and the app itself. The page opens normally, but a link checker calls it broken.

## In the files, not in the menu

| File | What it is |
|---|---|
| `frame.html` | The closed frame that Practice runs in. Opened by itself, it does nothing |
| `courses/` | Course packages in the repository. The site doesn't read them. They have to be imported |
