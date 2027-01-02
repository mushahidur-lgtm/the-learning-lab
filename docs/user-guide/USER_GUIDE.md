# The Learning Lab: user guide

31 December 2026. How to use every page of the [site](https://mushahidur-lgtm.github.io/the-learning-lab/).

## What The Learning Lab is

A private study library for professional AI certifications. It keeps lessons, practice, revision and progress in one place, on a computer, tablet or phone. It holds ten certification courses with 193 lessons, and a list of 23 Udemy courses and practice exams.

It is **not** official exam material, and it isn't connected to Anthropic, Microsoft or Udemy. Each course names the source of its outline and the day it was checked.

## The site at a glance

```mermaid
flowchart LR
  S[Sign in] --> D[Dashboard]
  D --> L[Course Library]
  D --> R[Revision]
  L --> C[Course overview]
  C --> G[Study guide]
  C --> X[Lesson]
  C --> P[Practice]
  X --> P
  X --> R
  D --> O[Learning Paths, Tutor, Settings, Help]
  D --> T[Plan study time]
  C --> T
```

In words: you sign in and land on the dashboard. From there you open the library or your revision. A course has an overview, a study guide and lessons, and CCAO-F, CCDV-F, CCAR-F, CCDV-P, AI-901, AI-103, AI-200, AI-300 and AB-100 also have practice. Finished lessons come back on the Revision page. Learning Paths, Tutor, Settings and Help are always in the menu. **Plan study time** puts your sessions in your calendar.

## Step by step

### The first time

The dashboard has a **Get started** card with four steps: add a course, finish a first lesson, plan study time, download a backup. Each one is ticked when you have done it. **Hide** puts the card away, and **Settings** brings it back.

### Go on studying

1. Open the site. The dashboard opens with your next lesson.
2. Choose **Resume lesson**. The button names the lesson.
3. Read, then choose **Mark done and continue**. The next lesson opens.
4. To leave a lesson for later, choose **Skip for now**.

### Revise

1. On the dashboard, choose the link that says how many lessons are to revise, or open **Revision**.
2. Try to remember the lesson before you open it.
3. Choose **Knew it** or **Need more work**. This decides when it comes back.

### Practise for CCAO-F, CCDV-F, CCAR-F, CCDV-P, AI-901, AI-103, AI-200, AI-300 or AB-100

1. Open the course and choose **Practice**.
2. Short of time? Choose **Daily five**. Otherwise choose **10 questions, weakest first**, or one domain.
3. Read why after each answer.
4. Try **Drills** and, near the exam, **Mock exam**.

### Add a course

1. Open **Course Library** and choose **Add course**.
2. Choose one of the three ways:
   - **Make it with Claude Code:** give the exam code or topic and an official link. Copy the prompt, paste it into Claude Code, wait for its check to pass, then import the folder it made.
   - **Import a course folder I already have:** choose the folder, check the list, then choose **Import**.
   - **Start by hand:** fill in the short code and title, then add modules and lessons yourself.
3. After an import, choose **Open course** or **Plan study time**.

### Plan study time in your calendar

1. Choose **Plan study time** on the dashboard or a course overview.
2. Check the days, time, minutes and lessons per session. Add your exam date if you have one.
3. Look at the sessions. If they don't all fit before the exam, the page says what is left out and offers a change that fits.
4. Choose **Download calendar file** and import it, as the page explains. Or choose **Add to Google Calendar** beside one session.

### Make a backup

1. Open **Settings** and find **Your data**.
2. Tick **Protect it with a password** if others can reach the place you keep it.
3. Choose **Download a backup**. Do this each week you study.

### On a phone

The menu is behind **Menu**, at the top left. In a lesson, the buttons sit in a bar at the bottom: **Previous**, **Contents**, **Skip** and **Done**.

| Dashboard | Menu | Lesson |
|---|---|---|
| ![Dashboard on a phone](screenshots/phone-dashboard.jpg) | ![The open menu on a phone](screenshots/phone-menu.jpg) | ![A lesson on a phone](screenshots/phone-lesson.jpg) |

## Signing in

### Sign in

![Sign in page](screenshots/01-sign-in.jpg)

Enter your email and password. There is no button to create an account. If two-step sign-in is on, the next page, **Enter your code**, asks for the 6-digit code from your authenticator app.

### Forgot your password

![Reset your password page](screenshots/02-reset-password.jpg)

Choose **Forgot your password?**, enter your email and choose **Email me a link**. The answer is the same for every address, so nobody can find out who has an account. Open the link in the same browser and choose a new password of at least 12 characters.

## Pip

Pip is the owl who keeps you company. Pip says what is next, how many lessons are due back, and something kind when you finish a lesson, a module or a course. Everything Pip says about your progress is real. Pip isn't an AI and doesn't read anything. If you want less of Pip, choose **Quiet** or **Hidden** in **Settings**.

## Every day

### Dashboard

![Dashboard with the lesson to resume and the day's objectives](screenshots/03-dashboard.jpg)

| Part | What it shows |
|---|---|
| **Get started** | Four first steps, until you hide the card |
| **The top** | Your next lesson, **Resume lesson**, and Pip on the book it is in. The book's bands are the parts of the exam. They fill with gold as you finish lessons. **Practice** is there for CCAO-F, CCDV-F, CCAR-F, CCDV-P, AI-901, AI-103, AI-200, AI-300 and AB-100, and **Plan study time** |
| **Today** | Your own list for the day. Type what you want to get done and choose **Add**. What you don't tick stays on the list |
| **Also in progress** | Up to four other courses you have started |
| **Next in your paths** | The first unfinished course of each path that you haven't started |
| **Your shelf** | Every course as a book |
| **Recent activity**, **Finished so far** | The newest few of each |

A part with nothing in it isn't shown. There are no points, streaks or targets.

### Revision

![Revision page with lessons that are due](screenshots/08-revision.jpg)

**Due back** lists finished lessons whose day has come, longest waiting first, each stamped with the day it was due. It shows ten, and a button shows the rest. **Needs more work** lists weak topics with the reason. **Study sessions** shows when you studied and for how long. The exact rules are in the [study flow](STUDY_FLOW.md).

### Tutor

![Tutor page with a course chosen](screenshots/10-tutor.jpg)

Claude can teach you a course with questions, one at a time. This site has no AI in it, so you need your own Claude account.

1. Choose a **Course**, and a **Part** if you don't want all of it.
2. Choose **Copy instructions**, then **Open Claude**. Paste the text and send it.
3. To go on another day, type "save state" in Claude and keep the answer. Next time, paste it after "resume from:".

The text holds the tutor's rules and the names of the lessons. Lesson texts and your progress aren't in it, and what you do in Claude doesn't mark lessons as done.

## Courses

### Course Library

![The library, grouped by category](screenshots/04-library.jpg)

All courses by category. Search by code or title, choose a category, or sort by **Last studied** or **Progress**. Every course is a book. Each band is a part of its exam, as thick as it counts, and turns gold as you finish lessons. A thicker book has more lessons, a spark means finished, and each category has its own colour.

### Course overview

![Overview of CCAO-F](screenshots/05-course-overview.jpg)

The next lesson, what the exam covers, the course map, and every lesson with its state.

In the **Course map** each lesson is a numbered stop. Filled stops are done, the ring is your next lesson, and a dot means the lesson is due for revision. Choose a stop to open its lesson.

Beside them are the objectives and prerequisites, if the course has any, the **Outline source** with the day it was checked, and **Text checked** if you recorded a check. **Edit course** is under the title.

### Study guide

![Study guide of CCAO-F](screenshots/25-study-guide.jpg)

One page about the whole course: exam facts where the package gives them, how to study, and where the outline comes from. **Edit text** changes it. If a course has none, choose **Write one**.

### Lesson

![A lesson](screenshots/06-lesson.jpg)

Each lesson in the packages has a decision rule under **How to decide**, a **Common trap** and something to try. On a computer, the course contents are on the left. **Edit text** opens the lesson as Markdown. A draft you haven't saved is kept in that browser. If the text was changed on another device since you started, nothing is saved yet: you see both versions, and keep yours, keep the other, or edit one from both.

Further down are your own things:

![Done mark and buttons at the end of a lesson](screenshots/07-lesson-buttons.jpg)

| Part | What it does |
|---|---|
| **Practise this lesson** | Only in CCAO-F, CCDV-F, CCAR-F, CCDV-P, AI-901, AI-103, AI-200, AI-300 and AB-100. Opens the questions of that lesson |
| **On Udemy** | Links a Udemy course or lecture to the lesson |
| **Mark as not done** | Takes the done mark away |
| **Knew it**, **Need more work** | Shown when the lesson is due |

### Practice

CCAO-F, CCDV-F, CCAR-F, CCDV-P, AI-901, AI-103, AI-200, AI-300 and AB-100 have this. It runs in a closed frame that can't load or send anything over the web.

![The first page of Practice](screenshots/19-practice-today.jpg)

**Daily five** gives you five questions a day: the ones you missed first, then ones you haven't seen, from different domains. When you have had them all right, the ones from longest ago come back. They stay the same all day, and you can stop and go on later.

**Today** shows how much of the question bank you have mastered. Set your exam date there to see how many skills a week you need.

![Questions, by weakness or by domain](screenshots/20-practice-questions.jpg)

**Questions** gives a set of ten, your missed questions, or one domain. After each answer you see why:

![An answered question with its explanation](screenshots/21-practice-answer.jpg)

**Drills** are quick sorting exercises:

![The four sorting drills](screenshots/22-drills.jpg)

**Mock exam** has two lengths: 20 questions in 34 minutes, or 60 in 103 minutes. Its questions aren't in Practice. You see no results until you submit.

![The two mock exams](screenshots/23-mock-exam.jpg)

**Reset progress** on the first page clears the results and finished lessons of this course. The app then offers **Undo**. It is gone once you close it or load the page again.

### Plan study time

![Plan study time, with the form and the sessions](screenshots/27-plan-study-time.jpg)

Unfinished lessons come first, in course order, then revision, then the mock exams if the course has any. Nothing is made until you download the file or open a Google link, and the site has no access to your calendar.

- Import into a calendar of its own, named Study for example. If the plan changes, delete the old events first, then import the new file.
- Google Calendar imports files only in a computer's browser, not in its phone app.
- Reminders are in the file, but a calendar may use its own setting instead. The Google link can't carry a reminder.
- Your choices are kept in that browser only.

### Udemy links

![The Udemy part of a course](screenshots/26-udemy.jpg)

At the end of an overview, **Add Udemy course** stores an address, title, instructor and picture that you type yourself. **Add lesson link** points to one lecture. You tick **Done** by hand. Everything opens on Udemy, and the site reads nothing from there.

### Learning Paths

![A learning path with three courses](screenshots/09-learning-paths.jpg)

Put courses in the order you want to study them. The arrows change the order. Deleting a path leaves its courses alone.

## Changing the library

### Organise library

![Organise library](screenshots/12-organise.jpg)

Opened with **Edit** beside **Library** in the menu, or **Organise library** on the library page. Add, rename, move, sort and remove categories. A course sits in a subcategory. What you remove can be put back in **Settings**.

### Add a course and import

![Add a course page](screenshots/13-add-course.jpg)

![Import preview: two new courses, three unchanged](screenshots/14-import-preview.jpg)

The page offers three ways: with Claude Code, from a folder, or by hand.

An import shows first what would change. Untick what you don't want. Importing a course again replaces its text, also what you edited in the app, and keeps your progress. The version before it stays under **Earlier versions**.

### Edit course

![Edit course page](screenshots/15-edit-course.jpg)

Change the code, title, category, objectives, modules, exam weights and lessons. Under **Text last checked on** you record when you compared the text with the official outline. **Remove course** moves it to the **Removed** list.

## Settings

![Settings page](screenshots/16-settings.jpg)

| Part | What it does |
|---|---|
| **Get started** | Shows the card with the first steps again, if you hid it |
| **Appearance** | **Light**, **Dark** or **Match this device**, for this browser |
| **Pip** | **Lively**, **Quiet**, which stops Pip from moving, or **Hidden**, which takes Pip off every page |
| **Account** | **Sign out** here, or **Sign out on all devices**. Others can stay signed in for up to an hour |
| **Password and two-step sign-in** | Change your password, or add an authenticator app |
| **Your data** | **Download a backup** and **Restore a backup** |
| **Import earlier progress** | Reads a results file from the original CCAO-F page |
| **Removed** | **Put back** a course or category, or **Delete for good** |

![Dashboard in the dark appearance](screenshots/24-dark.jpg)

### Two-step sign-in

![Password and two-step sign-in in Settings](screenshots/17-two-step-sign-in.jpg)

Choose **Set up two-step sign-in**, scan the code with an authenticator app and type the 6 digits. Add a second app on another device too. There are no recovery codes. If you lose every app, the factor has to be removed in the Supabase dashboard.

### Backup and restore

![Your data, with the password fields open](screenshots/18-backup.jpg)

Nobody can reset a backup password. A restore only adds what is missing and never replaces what you have. All details are in [Backup and restore](../BACKUP-AND-RESTORE.md).

## What you can take away

| What | How |
|---|---|
| Your whole library and progress, with notes and bookmarks you saved before the app stopped showing them | **Download a backup**: a `.zip`, or a `.lab` file with a password |
| Course packages | They are inside the backup, one folder per course, and can be imported again |
| A page on paper | Your browser's own print command. The site has no print layout, and this wasn't tested |

## If something looks wrong

| What you see | What to do |
|---|---|
| "Your latest changes aren't saved online yet" | Go on. They are kept in this browser and sent when the connection is back |
| A change "couldn't be saved", with the reason | The database refused it for good. If it was a text, it is kept in this browser: **Copy** it, then **Discard** it |
| "The library did not load" | Check the connection. If you haven't used the site for a week, Supabase may have paused the project. Open its dashboard and restore it |
| Everything is gone after signing in | Don't restore anything yet. Check that you used the right account |
| An older version of the site | Close all its tabs and open it again. The host can keep a page for up to ten minutes |

More limits are listed in [Known issues](../reviews/KNOWN-ISSUES.md).
