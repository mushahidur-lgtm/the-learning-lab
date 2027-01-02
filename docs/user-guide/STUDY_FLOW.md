# Study flow

31 December 2026. The exact rules behind lessons, practice and revision, read from `src/revise.ts`, `src/model.ts`, `src/course/` and the CCAO-F page.

## Rules that always apply

- The site counts only what you did or said. It never guesses that you know something.
- Nothing is locked. You can open any lesson, in any order.
- Finished lessons, practice and ratings also work offline, in a page that is already open.

## The whole flow

```mermaid
flowchart TB
  A[Open a lesson] --> B{Finished?}
  B -->|Skip for now| N[Next lesson]
  B -->|Mark done and continue| W[Wait 3 days]
  W --> D[Due on the Revision page]
  D --> Q{How did it go?}
  Q -->|Knew it| L[Longer gap: 7, 21, 60, 120 days]
  Q -->|Need more work| T[Back tomorrow, and listed as weak]
  L --> D
  T --> D
```

The same as text:

```text
Open a lesson
├─ Skip for now ............. next lesson, this one stays open
└─ Mark done and continue
   └─ after 3 days: due on the Revision page
      ├─ Knew it ............ comes back after 7, then 21, 60 and 120 days
      └─ Need more work ..... comes back tomorrow, and is listed as weak
                              the next "Knew it" starts again at 7 days
```

## 1. A lesson

| You do | The site does |
|---|---|
| Open a lesson that has text | Remembers it as your place in the course |
| Open a lesson without text | Doesn't count it as studying |
| **Mark done and continue** | Saves the time, opens the next lesson |
| Finish the last lesson of a module | Says that the module is complete |
| Finish the last lesson of the course | Returns to the overview. The book gets its spark when no lesson is left, and the first time there is a small celebration |
| **Mark as not done** | Takes the mark away. The lesson leaves the revision list |

**Which lesson comes next:** the one where you were, if it isn't finished, otherwise the next unfinished one after it. After the end, it goes back to lessons you skipped.

## 2. Revision

| Event | Due again after |
|---|---|
| Lesson finished | 3 days |
| First **Knew it** | 7 days |
| Second | 21 days |
| Third | 60 days |
| Fourth and later | 120 days |
| **Need more work**, at any time | 1 day. The next **Knew it** gives 7 days again |

Days are calendar days where you are. A lesson that waits longer than its day stays on the list.

## 3. Weak topics

A lesson is listed under **Needs more work** when either is true:

- You gave at least 4 practice answers on it, and fewer than 70% were right.
- Your last rating was **Need more work**.

Practice answers exist only in CCAO-F, CCDV-F, CCAR-F, CCDV-P, AI-901, AI-103, AI-200, AI-300 and AB-100. In other courses, only your own ratings count.

## 4. Practice in CCAO-F, CCDV-F, CCAR-F, CCDV-P, AI-901, AI-103, AI-200, AI-300 and AB-100

| Part | Rule |
|---|---|
| Mastered | Your latest answer to the question was right. One wrong answer takes it away again |
| **10 questions, weakest first** | Questions last answered wrong come first, then new ones, then ones you had right |
| **Daily five** | Five questions in the same order of need, each from the domain with the fewest so far. Among questions you had right, the ones answered longest ago come first. Chosen once a day. Never from the mock exam |
| Percentage on **Today** | The mastered share of each domain, weighted like the exam |
| Weekly pace | From your exam date: unread skills divided by the weeks left, keeping the last week free for mock exams |
| **Drills** | Four exercises. The best score of each is kept |

## 5. Mock exam

```text
Mock exam
├─ Short mock: 20 questions, 34 minutes
└─ Full mock: 60 questions, 103 minutes, every mock question
   ├─ Leave .... asks again, then ends without a score
   └─ Submit ... asks again if questions are unanswered
      ├─ score, and result per domain
      ├─ every question with its explanation
      └─ Practise the skills you missed: Practice questions on the same lessons
```

The mock has 60 questions of its own, which Practice never shows. The clock starts at once, and the exam ends by itself when the time is up. An unanswered question lowers the score. Mock answers don't change your practice results. The page itself says that the real pass mark, a scaled 720, isn't the same as 72% correct.

## 6. Study sessions

A session starts with the first thing you do in a course and ends with the last. Half an hour without marking, writing or answering anything, or changing to another course, starts a new one. Sessions under a minute aren't shown. The page lists the last 14 days on which you studied.

## 7. Several devices

| What happened on two devices | Result |
|---|---|
| Different lessons finished | Both are kept |
| Practice results on both | They are combined |
| An objective added while offline | It isn't saved. Objectives need a connection |
