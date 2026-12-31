---
name: add-course
description: "Makes a course package for The Learning Lab from an exam code or topic: official outline, lessons, questions and course.json, ready to import. Use when the user types /add-course, or asks to add or make a course for The Learning Lab."
---

# Make a course for The Learning Lab

Make one course package: a folder that I import into my study app, The Learning Lab. The exam code or topic, and the link to the official outline, are at the end of this text or in my message. Ask me for the topic if it is missing. Ask nothing else unless you can't go on without it.

## 1. Find the outline

- Use the official exam outline for the modules, the lessons and the weights. Open it and read it now, don't rely on memory.
- If I gave no link, look for the official page yourself.
- Record the link and the date you checked it in `source`. If there is no official source, tell me, set `official` to `false` and leave out the weights.
- Never guess a weight. Leave `weight` out when the outline has none.

## 2. Write the lessons

- Write everything in original words. Never copy Udemy text, real exam questions or exam dumps.
- Check facts about products against the current official documentation. Don't guess: keep a list of what you couldn't confirm.
- Aim for 300 to 600 words a lesson, in plain language, not counting the questions.
- Give each lesson these parts, in this order: a short explanation without a heading, then `## What to know`, `## Worked example`, `## How to decide`, `## Common trap`, `## Try it` and `## Practice`.
- Don't repeat the lesson's title as a heading. The app shows it.
- Under `## Practice`, put at least three questions of your own in one block like the one below. Each has four answers, one of them marked `[x]`, and an explanation after `>`. Put an empty line between two questions and none inside a question.
- Vary the place of the right answer, and keep the answers about the same length, so neither gives it away.

```quiz
A team needs to store files that are rarely opened, at the lowest price. What fits best?
- [ ] The hot access tier
- [ ] The cool access tier
- [x] The archive access tier
- [ ] A premium file share
> Archive has the lowest storage price, and slow, paid reading suits files that are rarely opened.
```

## 3. Write the folder

```text
az-900/
  course.json
  README.md
  lessons/
    describe-cloud-computing.md
```

`course.json` looks like this:

```json
{
  "format": 1,
  "id": "az-900",
  "code": "AZ-900",
  "title": "Azure Fundamentals",
  "description": "One line on what the course covers.",
  "type": "standard",
  "source": {
    "label": "Microsoft study guide for AZ-900",
    "url": "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900",
    "official": true,
    "checked": "2026-12-31"
  },
  "objectives": ["What the learner can do afterwards"],
  "prerequisites": ["What the learner should know first"],
  "modules": [
    {
      "id": "m1",
      "title": "Describe cloud concepts",
      "weight": [25, 30],
      "lessons": [
        { "id": "describe-cloud-computing", "title": "Describe cloud computing", "file": "lessons/describe-cloud-computing.md" }
      ]
    }
  ]
}
```

- `id` has small letters, numbers and hyphens. No two modules or lessons in the course share an `id`. If you update a course that exists, keep its ids, because my progress is saved against them.
- `weight` is the share of the exam in percent, from and to. For one number, write it twice.
- `checked` is a date as year-month-day.
- File names have only letters, numbers, hyphens and dots.
- `README.md` is the study guide: what the exam is like, how to study for it, the source with its date, and a line saying that this is an independent study aid.
- In the Learning Lab's own repository, put the folder in `courses/`, beside the courses it belongs with. Anywhere else, make it in the current folder. Change no other files.

## 4. Check it

Check all of this with a short script or by reading the files again, and repair what is wrong:

- `course.json` is valid JSON, no `id` is used twice, and every `file` exists.
- The published weights add up to about 100.
- Every topic of the outline is in a lesson.
- Every lesson has all its parts, and at least three questions with four answers, one right answer and an explanation.
- The right answer isn't the longest one in more than about a third of the questions.

## 5. Tell me

Say whether every check passed. Then give me the full path of the folder, the source with its date, and the list of what you couldn't confirm. To import it, I open **Add a course** in The Learning Lab, choose **Choose folder** and pick that folder.
