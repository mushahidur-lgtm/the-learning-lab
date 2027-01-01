---
name: add-course
description: "Makes a course package for The Learning Lab from an exam code or topic: official outline, lessons, practice questions, drills and a mock exam, checked and ready to import. Use when the user types /add-course, or asks to add or make a course for The Learning Lab."
---

# Make a course for The Learning Lab

Make one course package: a folder that I import into my study app, The Learning Lab. The exam code or topic, and the link to the official outline, are at the end of this text or in my message. Ask me for the topic if it is missing. Ask nothing else unless you can't go on without it.

Work in the Learning Lab's own folder, the one with `courses/library.json` and `tools/course.ts`. If you aren't in it, stop and ask me to open Claude Code there, because the two commands below exist only there. Don't commit, push or publish anything.

## 1. Find the outline

- Use the official exam outline for the modules, the lessons and the weights. Open it and read it now, don't rely on memory.
- If I gave no link, look for the official page yourself.
- Record the link and the date you checked it in `source`. If there is no official source, tell me, set `official` to `false` and leave out the weights.
- Never guess a weight. Leave `weight` out when the outline has none.

## 2. Write the lessons

- Write everything in original words. Never copy Udemy text, real exam questions or exam dumps.
- Check facts about products against the current official documentation. Don't guess: keep a list of what you couldn't confirm.
- Aim for 300 to 600 words a lesson, in plain language, not counting the questions.
- Give each lesson these parts, in this order: a short explanation without a heading, then `## What to know`, `## Worked example`, `## How to decide`, `## Common trap` and `## Try it`.
- Under `## How to decide`, write the rule as a quote, on a line that starts with `>`.
- Don't repeat the lesson's title as a heading. The app shows it. Put no questions in the lesson: they go in `practice.json`.

## 3. Write the folder

Its place is `courses/<category>/<subcategory>/<id>/`, with the ids that `courses/library.json` uses. Add the course's id to the subcategory where it fits best. If none fits, ask me before you add one. If the course is already there, tell me and ask before you change it.

```text
az-900/
  course.json
  practice.json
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
  "type": "interactive",
  "entry": "index.html",
  "entryLabel": "Practice",
  "source": {
    "label": "Microsoft study guide for AZ-900",
    "url": "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900",
    "official": true,
    "checked": "2026-12-31"
  },
  "mock": [{ "name": "Full mock", "minutes": 60 }],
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

## 4. Write the practice page's data

`practice.json` looks like this:

```json
{
  "intro": "One or two lines at the top of the practice page.",
  "questions": [
    {
      "id": "describe-cloud-computing-1",
      "lesson": "describe-cloud-computing",
      "question": "A team needs to store files that are rarely opened, at the lowest price. What fits best?",
      "answers": ["The archive access tier", "The standard hot access tier", "The cool access tier", "A premium file share"],
      "why": "Archive has the lowest storage price, and slow, paid reading suits files that are rarely opened."
    }
  ],
  "drills": {
    "sets": [
      {
        "id": "service-models",
        "title": "Which service model?",
        "about": "Say who runs what.",
        "groups": ["IaaS", "PaaS", "SaaS"],
        "items": [{ "text": "You patch the operating system yourself", "answer": "IaaS", "why": "With IaaS the provider stops at the virtual machine." }]
      }
    ]
  },
  "mock": {
    "note": "One line on the real pass mark, if it is published.",
    "exams": [{ "name": "Full mock", "questions": 40, "minutes": 60 }],
    "questions": [
      {
        "id": "describe-cloud-computing-m1",
        "lesson": "describe-cloud-computing",
        "question": "Which cost falls when a company moves from its own servers to the public cloud?",
        "answers": ["Buying hardware up front", "Paying for what it uses", "Training its own staff", "Licences that it keeps using"],
        "why": "The provider owns the hardware, so the company no longer pays for it in advance."
      }
    ]
  },
  "about": {
    "title": "The exam",
    "facts": [["45 min", "to answer the questions"]],
    "notes": ["Anything the learner should know about this version of the exam."],
    "smallPrint": "Independent study aid, not from the exam's maker. All questions are original practice, not real exam items."
  }
}
```

- Write at least three questions for every lesson, with four answers each. Put the right answer first: the page mixes them.
- Keep the four answers about the same length. The check fails if the right one is the single longest in more than 35% of the questions, in Practice or in the mock exam.
- Give every question an `id` that no other has. If you update a course, keep the ids and the order of the answers, because results are saved against them.
- Name each mock exam and its minutes in `course.json` too, under `mock`, so that a study plan can make time for it.
- The mock exam has questions of its own, never the ones from Practice. Write as many as its largest size asks, with the share of each module equal to its exam weight. Aim for the length of the real exam, up to 60.
- Give the course two to four sorting drills with six to ten items each.
- Everything here is plain text, without Markdown or HTML. Put in `facts` only what the official source says, or leave `about` out.

## 5. Make the page and check it

```text
npm run course:build -- courses/<category>/<subcategory>/<id>
npm run course:check -- courses/<category>/<subcategory>/<id>
```

- Repair what the check names, build again and check again, until it says that every check passed. Repair what "could be better" as well. Only an unofficial source may stay on that list.
- Never edit `index.html` yourself. The build makes it.
- Then run `npm run course:check` without a folder. It also checks `library.json`, and the site can't be published while it finds a fault. Don't put the new course under `older` there: that is for courses from before these rules.
- Then check what a command can't: every topic of the outline is in a lesson, every right answer is right, and no wrong answer could be right too.

## 6. Tell me

Say what the check answered. Then give me the full path of the folder, the source with its date, and the list of what you couldn't confirm. To import it, I open **Add a course** in The Learning Lab, choose **Choose folder** and pick that folder.
