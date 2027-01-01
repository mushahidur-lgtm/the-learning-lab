# How to review a course

## States

| State | Use it when |
|---|---|
| Not reviewed | Nobody compared it with a source |
| Source checked | The named facts were compared with an official source, and nothing had to change |
| Updated | They were compared, and something was corrected or added |
| Requires clarification | The official source doesn't settle a point. Name the point |
| Awaiting independent subject-matter review | Checked against sources, and ready for a qualified person |
| Independently reviewed by (name, date) | A qualified person really did it. **Claude never sets this** |

A course gets the last state only with a name, a date, what the person is qualified in, and what they read.

## Sources, in this order

1. The official exam guide, or Microsoft's study guide and certification page.
2. The maker's product documentation.
3. The documentation of a project that the product uses, such as KEDA.

Blogs, search results, videos and lists of "real" exam questions don't count. Never use the last kind at all.

## Facts

For each one, write down the statement, the source's title and address, its version or effective date, the day you opened it, and the result.

- Keep three dates apart: when it was published, when it takes effect and when you checked.
- If a list takes effect later, say so in the study guide until that day.
- If the exam guide and the documentation differ, give both. The exam follows its guide, and your work follows the documentation.
- If a page doesn't answer the question, write "Unclear". Don't fill the gap from a general rule.

## Lessons

Each lesson has one aim, correct facts, a rule for deciding, a common trap and something to do. A worked example shows the rule in use. Add words only when they teach something.

## Questions

- One answer is the best, and you can say why each other one is worse.
- Wrong answers are mistakes that a real person would make.
- The right answer isn't given away by its length or its wording.
- The explanation gives the reason, and doesn't just repeat the answer.
- The question belongs to its lesson, and the mock follows the official weights.
- It is our own. Nothing is copied from an exam, a course or a list of leaked questions.

## After a review

1. Change the package in `courses/`, and **keep every id**. If a question is wrong, correct it under its id.
2. Update `source.checked` in `course.json` only if you compared the outline again.
3. Run `npm run course:build -- <folder>` if the course has practice, then `npm run course:check`.
4. Update the register, the audit and the matrix.
5. After publishing, import the course again in the app. Progress stays.

## When to look again

- Before you book an exam, and again a week before it.
- When a guide gets a new version. AB-100 changes on 11 January 2027.
- AI-200, AI-103 and the courses about Claude products: every three months. They hold the most facts that change.
