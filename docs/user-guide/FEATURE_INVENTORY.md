# Feature inventory

31 December 2026, for the next release in the [changelog](../../CHANGELOG.md). "Tested by" names files in `tests/`. A dash means that no test of its own was found.

## Features

| Feature | Purpose | Where | Needs a connection | Tested by |
|---|---|---|---|---|
| [Sign in](USER_GUIDE.md#sign-in) | Keep the library private | First page | Yes | `e2e/manage` |
| [Password by email](USER_GUIDE.md#forgot-your-password) | Get back in | Sign in | Yes | `e2e/manage` |
| [Two-step sign-in](USER_GUIDE.md#two-step-sign-in) | Protect against a stolen password | Settings | Yes | `e2e/manage`, `schema` |
| Sign out on all devices | End a stolen or forgotten sign-in | Settings | Yes | `e2e/manage` |
| [Resume](USER_GUIDE.md#dashboard) | Resume at once | Dashboard | No | `model` |
| Get started | First steps, ticked when done | Dashboard | No | `e2e/start` |
| [Plan study time](USER_GUIDE.md#plan-study-time) | Put study sessions in a calendar | Plan, from a course or the dashboard | No | `plan`, `e2e/start` |
| Help | Short instructions | Help | No | `e2e/start` |
| Today | Own objectives for the day | Dashboard | Yes, to change | `e2e/app` |
| [Library search and sort](USER_GUIDE.md#course-library) | Find a course | Course Library | No | `model` |
| [Lessons](USER_GUIDE.md#lesson) | Read and mark done | Course | Only to load the text | `e2e/app`, `sync` |
| Edit lesson text | Correct or write a lesson. Shows both versions if it changed elsewhere | Lesson | Yes. The draft stays in the browser | `e2e/study` |
| [Course map](USER_GUIDE.md#course-overview) | See the whole course at a glance | Overview | No | `e2e/app` |
| [Revision](USER_GUIDE.md#revision) | Repeat at growing gaps | Revision, lesson | No | `revise`, `e2e/app` |
| [Tutor](USER_GUIDE.md#tutor) | Be taught with questions, in Claude | Tutor | Yes, in Claude | `e2e/study` |
| Weak topics | See what to repeat | Revision | No | `revise` |
| Study sessions | See when you studied | Revision | No | `revise` |
| [Practice](USER_GUIDE.md#practice) | Questions, drills, mock exams | CCAO-F, CCDV-F, CCAR-F, CCDV-P, AI-901, AI-103, AI-200, AI-300, AB-100 | Only to open it | `practice`, `e2e/practice`, `e2e/frame` |
| Daily five | A short set each day | CCAO-F, CCDV-F, CCAR-F, CCDV-P, AI-901, AI-103, AI-200, AI-300, AB-100 | Only to open it | `e2e/practice` |
| Undo a practice reset | Repair a slip | After a reset | No | `e2e/practice` |
| [Learning Paths](USER_GUIDE.md#learning-paths) | Order courses | Learning Paths | Yes, to change | `e2e/study` |
| [Udemy links](USER_GUIDE.md#udemy-links) | Follow a Udemy course beside a lesson | Overview, lesson | Yes, to change | `udemy`, choices only |
| [Organise library](USER_GUIDE.md#organise-library) | Change categories and order | Library | Yes | Opened only, `e2e/app` |
| [Import](USER_GUIDE.md#add-a-course-and-import) | Add or update packages | Add a course | Yes | `packages`, `e2e/manage`, `e2e/study` |
| Earlier versions | Go back after an import | Edit course | Yes | `packages`, `e2e/manage` |
| [Backup and restore](USER_GUIDE.md#backup-and-restore) | Keep a copy | Settings | Yes | `backup`, `lock`, `zip`, `e2e/manage`, `e2e/study` |
| Import earlier progress | Bring results from the old page | Settings | No | `model`, reading only |
| Removed | Put back or delete for good | Settings | Yes | - |
| Appearance | Light, dark or as the device | Settings | No | `theme`, `e2e/app`, `tokens` |
| [Pip](USER_GUIDE.md#pip) | Company, and a reaction when something is finished. Can be quiet or hidden | Most pages | No | `e2e/pip` |

## What leaves the site

| Output | Form | Contains |
|---|---|---|
| Backup | `.zip`, or `.lab` with a password | Everything listed in [Backup and restore](../BACKUP-AND-RESTORE.md) |
| Links to official guides, Udemy and web pages in lessons | Open in a new tab | Nothing about you is added to the address |
| Pictures from other sites in lessons | Loaded when you read | That site can see that the picture was loaded |

## Checked

- All pages above open without errors at three sizes, in light and dark, with automated accessibility checks. These find only part of all problems.
- Every address in the [navigation tree](SITE_NAVIGATION_TREE.md) was compared with the code.
- Every button and heading in bold in these guides was searched for in the source.

## Not checked

- Real phones, tablets and screen readers.
- Real password emails and authenticator codes from the hosted service.
- Printing pages from the browser.
- Whether the content of the lessons is right. See the [review inventory](../review/REVIEW-INVENTORY.md).

## Gaps and inconsistencies found

Nothing in the app was changed for this list. None of these stops you from studying.

| No. | Finding | Effect |
|---|---|---|
| 1 | The menu says "Course Library", the page heading says "Library" | Small. Two names for one page |
| 2 | "Edit" in the menu opens a page called "Organise library" | The word doesn't say where you will land |
| 3 | Only CCAO-F, CCDV-F, CCAR-F, CCDV-P, AI-901, AI-103, AI-200, AI-300 and AB-100 have practice questions | Weak topics in CCAR-P come only from your own ratings |
| 4 | An exam date set in Practice fills in the study plan, but one set in the plan stays in that browser | The dashboard knows neither |
| 5 | The lesson editor can make small quizzes, but no lesson in the packages uses one | A feature nobody meets |
| 6 | Objectives, lesson links and courses in a path are removed at once, without a question or Undo | A slip has to be repaired by hand. Courses and categories do have Undo |
| 7 | The site always starts in the light appearance until you choose another | A device set to dark still shows a light page the first time |
| 8 | Every address except the first page is answered with status 404 | Pages open normally, but link checkers and some previews call them broken. This comes with GitHub Pages |
| 9 | A backup has to be made by hand, and nothing reminds you | The longer ago the last one, the more you can lose |
| 10 | Notes and bookmarks saved earlier can't be seen in the app | They are kept in the account and in every backup |
| 11 | No course has a recorded text check | The **Text checked** field is empty everywhere in the packages |
