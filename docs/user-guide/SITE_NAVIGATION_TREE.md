# Site navigation tree

31 December 2026. Every page, its main buttons and its address, read from `src/App.tsx`, `src/Course.tsx`, `src/course/` and the pages themselves. Addresses are relative to `https://mushahidur-lgtm.github.io/the-learning-lab`.

## Overview

```mermaid
flowchart TB
  S[Sign in] --> H[Dashboard]
  H --> LIB[Course Library]
  H --> PA[Learning Paths]
  H --> RE[Revision]
  H --> TU[Tutor]
  H --> SE[Settings]
  H --> HE[Help]
  H --> PL[Plan study time]
  LIB --> ORG[Organise library]
  LIB --> ADD[Add a course]
  LIB --> C[Course overview]
  C --> G[Study guide]
  C --> L[Lesson]
  C --> P[Practice, CCAO-F, CCDV-F, CCAR-F, CCDV-P, AI-901, AI-103, AI-200, AI-300 and AB-100]
  C --> E[Edit course]
  C --> PL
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
│  ├─ Get started → four first steps, Hide
│  ├─ Plan study time
│  ├─ Next lesson → Resume lesson, Practice
│  ├─ Today → add, tick or remove an objective, lessons to revise
│  ├─ Also in progress, Next in your paths → course
│  ├─ Your shelf → course, All courses
│  └─ Recent activity, Finished so far
├─ Course Library
│  ├─ Search, Category, Sort by
│  ├─ Organise library
│  │  ├─ Category → move, Edit (rename, Remove), Add subcategory
│  │  ├─ Subcategory → move, Edit (rename, Inside, Remove), Add course
│  │  └─ Course → move, Edit
│  ├─ Add course
│  │  ├─ Make it with Claude Code → copy the prompt
│  │  ├─ Import a course folder → preview → Import → Open course, Plan study time
│  │  └─ Start by hand → Edit course
│  └─ Course
│     ├─ Overview
│     │  ├─ Start or Resume lesson
│     │  ├─ Plan study time → download a calendar file, Add to Google Calendar
│     │  ├─ Course map → lesson
│     │  ├─ Modules → lesson
│     │  ├─ On Udemy → Add Udemy course, Open on Udemy, Add lesson link, Done, Edit
│     │  └─ Edit course
│     │     ├─ Details, objectives, prerequisites, modules, lessons
│     │     ├─ Earlier versions → Use this version
│     │     └─ Remove course
│     ├─ Study guide → Edit text, or Write one
│     ├─ Lesson
│     │  ├─ Edit text or Write this lesson
│     │  ├─ Practise this lesson (CCAO-F, CCDV-F, CCAR-F, CCDV-P, AI-901, AI-103, AI-200, AI-300 and AB-100)
│     │  ├─ On Udemy
│     │  ├─ Mark as not done, Knew it, Need more work (when they apply)
│     │  └─ Previous, Skip for now, Mark done and continue
│     └─ Practice (CCAO-F, CCDV-F, CCAR-F, CCDV-P, AI-901, AI-103, AI-200, AI-300 and AB-100)
│        ├─ Today → next lesson, Daily five, exam date, domains, Reset progress
│        ├─ Questions → weakest first, Daily five, missed, by domain
│        ├─ Drills → four exercises
│        └─ Mock exam → short, full
├─ Learning Paths → New path, Add to path, move, Remove, Delete path
├─ Revision → Due back, Needs more work, Study sessions
├─ Tutor → Copy instructions, Open Claude, See the text
├─ Help → a link to each page it explains
└─ Settings
   ├─ Get started, when the card is hidden
   ├─ Appearance → Light, Dark, Match this device, and Pip
   ├─ Account → Sign out, Sign out on all devices
   ├─ Password and two-step sign-in → Change password, Set up two-step sign-in
   ├─ Your data → Download a backup, Restore a backup
   ├─ Import earlier progress
   └─ Removed → Put back, Delete for good
```

## On every page

| Tool | Where |
|---|---|
| Menu with seven pages, Help included, and the library tree | On the left. Behind **Menu** on screens up to 900 px wide |
| Fold the menu | The button at the top of the menu. In a lesson it starts folded on screens up to 1500 px |
| Skip to content | The first stop with the Tab key |
| Messages about saving, and **Undo** after removing something | At the top of the page |

## Pages you can reach from several places

| Page | From |
|---|---|
| A lesson | Dashboard, course overview, contents list, Revision |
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
| `/tutor` | Tutor | |
| `/settings` | Settings | |
| `/help` | Help | |
| `/plan` | Plan study time | `?course=` the course to plan |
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
