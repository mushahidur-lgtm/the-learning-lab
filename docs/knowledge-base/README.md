# Knowledge base

31 December 2026. What the library teaches, and where it comes from.

- [Course catalogue](COURSE-CATALOGUE.md): every course, module and lesson, with links to the text and the source.
- [CCAO-F question bank](QUESTION-BANK.md): the 60 Practice questions and 4 sorting drills, **with the answers**. The 60 mock exam questions aren't in it, so the mock stays a surprise.
- [PDF of all three](Learning-Lab-Knowledge-Base.pdf)

The catalogue and the question bank are made from the course packages by `npm run docs`. The live library is a separate copy: text edited in the app isn't here, and a change here reaches the site only when the package is imported again.

## How a lesson is built

| Part | Purpose |
|---|---|
| Main facts | What to know, in short |
| **How to decide** | One rule for choosing between options |
| **Common trap** | One mistake the exam or daily work invites |
| Something to try | A task to do before marking the lesson done |

All 193 certification lessons have a rule, a trap and a task.

## Where the content comes from

| Content | Source | Limit |
|---|---|---|
| Domains, weights, lesson titles | The official guide named in each course | Checked on 29 or 30 December 2026, and again on 1 January 2027 |
| Lesson text | Short summaries in our own words, from the guides and product documentation | Key facts were compared with official sources on 1 January 2027, see the [audit](../content-quality/CONTENT-AUDIT.md). Not checked by a second person |
| CCAO-F, CCDV-F, CCAR-F, CCDV-P, AI-901, AI-103, AI-200, AI-300 and AB-100 questions | The courses say that they are original practice, not real exam items | Not checked by Anthropic, Microsoft or a certified person |
| Udemy courses | Chosen on 30 December 2026 | Links and prices can change. Nothing was copied from Udemy |

## Keeping it right

1. Open the official guide from the course overview and compare the version, areas and weights.
2. Correct the package in `courses/`, keep every `id`, and import it again. For a small slip, use **Edit text** in the app.
3. Record the date and what you found, under **Text last checked on** in **Edit course**.
4. Update the [review inventory](../review/REVIEW-INVENTORY.md) and run `npm run docs`.

Never add real exam questions or text copied from a paid course.
