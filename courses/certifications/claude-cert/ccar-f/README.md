This course teaches the five areas of the official exam guide, version 1.2, effective December 2026. Each lesson has the main facts, a worked example, one decision rule, one common trap and one task to try.

## The exam

| | |
|---|---|
| Questions | 60, in 4 scenarios drawn from a bank of 6 |
| Question style | Multiple choice, based on scenarios |
| Time | 120 minutes |
| To pass | 720 on a scale of 100–1,000 |
| Fee | $125 USD |
| Valid for | 12 months |
| Retakes | Wait 14 days after the first failed attempt, 30 after the second and 90 after the third. Four attempts at most in 12 months |
| Renewal | A free online assessment before it expires. After that, the full exam at the full fee |

Source: [CCAR-F exam guide 1.2 (PDF)](https://cc.sj-cdn.net/instructor/34hhd92iyp94a0gtbr15cy5jk/public/1798161298/Claude_Certified_Architect_-_Foundations_Exam_Guide_v1.2.pdf), checked 1 January 2027.

## How to study

1. Read a lesson and do its task before you mark it done.
2. Answer that lesson's questions in Practice. A question counts as mastered when your latest answer is right.
3. Use the sorting drills until the calls are quick.
4. Build one small agent with two or three tools, a hook that refuses a call, and a subagent. Set up Claude Code in a project of your own, with a `CLAUDE.md`, a rule with paths and a skill. Requests to the API cost money, so check the prices first.
5. Save the full mock exam for your final week.

## Where the exam guide and today's documentation differ

| Exam guide | Documentation today |
|---|---|
| The tool `Task` starts subagents | It is called `Agent` |
| `allowed-tools` and `allowedTools` limit the tools | They approve tools in advance. Others are needed to take tools away |
| `/memory` shows the loaded instruction files | `/context all` does |
| Forcing a tool guarantees the call | Some of the newest models refuse it. Strict tools and structured outputs are the other ways |
| 2 to 4 examples | 3 to 5 examples |

The lessons give both. In the exam, expect the words of the guide.

## About this material

Independent study aid, not from Anthropic. The lessons and questions are in our own words, based on the exam guide and Anthropic's product documentation. Claude features change often, so check the current documentation for anything you will rely on. All questions are original practice, not real exam items.

Review: on 1 January 2027 the outline and the exam facts were compared with the official guide. The lessons were written again the same day from the guide and current documentation. The code and settings in them were not run. No independent expert has reviewed this course.

## On Udemy

- [CCAR-F full course](https://www.udemy.com/course/claude-certified-architect-foundations-complete-course/), Anton Voroniuk and Anton Pavelko
- [CCAR-F exam prep](https://www.udemy.com/course/certified-claude-architect-masterclass-2026/), Jacob Bushong
- [CCAR-F practice exams](https://www.udemy.com/course/anthropic-claude-certified-architect-3-full-practice-exams/), Frank Kane

Chosen on 30 December 2026. More detail is in the Udemy Picks course.
