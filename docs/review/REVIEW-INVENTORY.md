# Content review inventory

31 December 2026. **No content has been checked by a second person.** The outlines were compared with their sources once, by the AI assistant that wrote the courses, on the dates below. That isn't a review.

Start with the [statements to check first](STATEMENTS-TO-CHECK.md). When a review happens, replace "Pending" with the name, result and date, and record it in the app too, under **Text last checked on** in **Edit course**. A later change to the text cancels it.

## Check these first

1. **Exam facts:** length, pass mark, fee, dates. You plan by them.
2. **Areas and weights:** they decide what to study most.
3. **CCAO-F questions and answers:** a wrong answer is learned too.
4. **Rules under "How to decide":** 193 short rules, easy to make too simple.
5. **Facts about products:** names, limits and features change often.

## By course

| Course | Lessons | Outline from | Outline compared | Text review |
|---|---|---|---|---|
| CCAO-F | 21 | [CCAO-F exam guide 1.1](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946609/Claude_Certified_Associate_-_Foundations_Exam_Guide_Updated_Dec_7.pdf) | 2026-12-29 | Pending |
| CCDV-F | 24 | [CCDV-F exam guide 1.1](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf) | 2026-12-30 | Pending |
| CCAR-F | 30 | [CCAR-F exam guide 1.2](https://cc.sj-cdn.net/instructor/34hhd92iyp94a0gtbr15cy5jk/public/1798161298/Claude_Certified_Architect_-_Foundations_Exam_Guide_v1.2.pdf) | 2026-12-30 | Pending |
| CCDV-P | 25 | [CCDV-P exam guide 1.0](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794947325/Claude_Certified_Developer-Professional_Exam_Guide.pdf) | 2026-12-30 | Pending |
| CCAR-P | 39 | [CCAR-P exam guide 1.1](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946420/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf) | 2026-12-30 | Pending |
| AI-901 | 7 | [Microsoft study guide for AI-901](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-901) | 2026-12-30 | Pending |
| AI-103 | 14 | [Microsoft study guide for AI-103](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-103) | 2026-12-30 | Pending |
| AI-200 | 9 | [Microsoft study guide for AI-200](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200) | 2026-12-30 | Pending |
| AI-300 | 14 | [Microsoft study guide for AI-300](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-300) | 2026-12-30 | Pending |
| AB-100 | 10 | [Microsoft study guide for AB-100](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ab-100) | 2026-12-30 | Pending |
| UDEMY | 23 | [Udemy](https://www.udemy.com/) | 2026-12-30 | Pending |

The text and links of every lesson are in the [course catalogue](../knowledge-base/COURSE-CATALOGUE.md).

## By kind of content

| Content | Where | Source | Review | Open points |
|---|---|---|---|---|
| Exam facts | `README.md` of each course | Official guides | Pending | AI-200 and AI-300 give no version date. The Microsoft courses give no fee, because it depends on the country. AB-100 gives no length |
| Areas and weights | `course.json` of each course | Official guides | Pending | Microsoft gives ranges. The bar on the overview uses the middle |
| Lesson text | `lessons/` of each course | Guides and product documentation, in our own words | Pending | Single facts have no link to their source |
| CCAO-F questions, answers and explanations | `index.html` of CCAO-F, listed in the [question bank](../knowledge-base/QUESTION-BANK.md) | Original practice, says the course | Pending | Some answers are a matter of judgement, as in the exam. Nobody who holds the certificate has tried them |
| CCAO-F drills | The same file | The same | Pending | The same |
| CCDV-F questions, answers, explanations and drills | `practice.json` of CCDV-F | Original practice, says the course | Pending | The same. Not in the question bank |
| Udemy list | `udemy-picks` | Udemy's public pages, 30 December 2026 | Pending | Courses can change or disappear |
| Texts of the app | `src/` | Written for the site | Read during the work, not by a second person | Two names for the library page, see the [feature inventory](../user-guide/FEATURE_INVENTORY.md#gaps-and-inconsistencies-found) |

## What was checked by a program

- Each package is complete, and every lesson has its file (`model.test.ts`).
- Each certification lesson has a rule, a trap and a task.
- Each outline names a source and the day it was checked.

A program can't tell whether a statement is true.
