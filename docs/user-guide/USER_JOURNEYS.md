# Four study situations

31 December 2026. The site has one user, its owner. These are four situations that owner can be in, not four people. The details in them are made up.

| Journey | Starts with | Ends with |
|---|---|---|
| [1. An evening of study](#journey-1-an-evening-of-study) | Half an hour free | One lesson further, one note |
| [2. The last weeks before CCAO-F](#journey-2-the-last-weeks-before-ccao-f) | An exam date | A list of what to repeat |
| [3. A new certification](#journey-3-a-new-certification) | A course folder | A course in the library and in a path |
| [4. A lost phone](#journey-4-a-lost-phone) | Someone may have the sign-in | A new password and a safe library |

## Journey 1: An evening of study

```mermaid
flowchart LR
  A[Dashboard] --> B[Revise what is due] --> C[Resume lesson] --> D[Write a note] --> E[Mark done and continue]
```

1. The dashboard says that three lessons are due. The owner opens **Revision**.
2. They try to recall each one, open it to check, and choose **Knew it** twice and **Need more work** once.
3. Back on the dashboard, **Resume lesson** opens the next lesson.
4. They read it, do the task under **Try it in Claude**, and write one line in **My note**.
5. **Mark done and continue** saves it and opens the next lesson.

![Lessons due on the Revision page](screenshots/08-revision.jpg)

| At the end | |
|---|---|
| **Saved** | One finished lesson, a note, three ratings, a study session |
| **Next** | The weak lesson comes back tomorrow. The two known ones come back in a week or later |

**If the connection drops:** the open page goes on working. A message says that the changes are kept in the browser.

## Journey 2: The last weeks before CCAO-F

```mermaid
flowchart LR
  A[Practice] --> B[Set the exam date] --> C[10 questions, weakest first] --> D[Drills] --> E[Full mock] --> F[Missed questions]
```

1. In **Practice**, the owner sets the exam date and reads how many skills a week are needed.
2. Each evening they do **10 questions, weakest first** and read the explanations.
3. They repeat a drill until every item is right.
4. In the final week they take the **Full mock**: 60 questions in 103 minutes.
5. The result shows each domain. **Practise missed questions** starts a set with every question last answered wrong, and those left open in this mock.

![The two mock exams and past results](screenshots/23-mock-exam.jpg)

| At the end | |
|---|---|
| **Learned** | Which domains are weak, by the owner's own answers |
| **Next** | Read the weak lessons again. They are listed on the Revision page |
| **Not known** | Whether they will pass. The questions are the library's own, not real exam questions |

## Journey 3: A new certification

```mermaid
flowchart LR
  A[Course Library] --> B[Add course] --> C[Choose folder] --> D[Check the preview] --> E[Import] --> F[Add to path]
```

1. The owner opens **Course Library**, then **Add course**.
2. They choose the folder with the package. The preview says what is new and what would change.
3. One course has lessons they edited in the app. They untick it, so their text stays.
4. **Import** adds the rest. All of it goes in, or none of it.
5. In **Learning Paths** they add the course after the one they are studying.

![Import preview](screenshots/14-import-preview.jpg)

| At the end | |
|---|---|
| **Saved** | The course, and the version before it if it was already there |
| **Next** | The dashboard shows it under **Next in your paths** when its turn comes |

**If the wrong version went in:** open **Edit course**, find **Earlier versions**, and choose **Use this version**.

## Journey 4: A lost phone

```mermaid
flowchart LR
  A[Replace the authenticator app] --> B[Sign out on all devices] --> C[Change password] --> D[Sign out on all devices again] --> E[Download a backup]
```

**First, if the phone had the authenticator app:** stay signed in on the computer. Signing out without another app locks you out.

1. On the computer, the owner opens **Settings**. With two-step sign-in on, they choose **Add another app**, scan the code with another device, and then remove the lost phone's app from the list.
2. They choose **Sign out on all devices**.
3. They sign in again, with the new app, and choose **Change password**.
4. They sign out on all devices once more, so no sign-in from the time between stays.
5. They sign in and download a backup with a password.

![Account and password settings](screenshots/16-settings.jpg)

| At the end | |
|---|---|
| **Safe** | The phone can't open the library any more, after up to about an hour |
| **Remember** | A second app, added before anything is lost, saves the first step |

**If no computer is signed in and the phone had the only app:** remove the factor in the Supabase dashboard, under Authentication, Users.
