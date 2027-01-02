Tests before release use yesterday's questions. Real users ask new ones, so keep measuring after release.

## What to know

- **Sample real traffic.** Grade a random share each day, and add a second sample from risky groups. Keep them apart, because only the random one shows the true rate.
- **Choose the measure by task:**

| Task | Measure |
|---|---|
| Extraction | Is each field correct? |
| Writing | Rubric, and how much people change |
| Agent | Is the task done? At what cost, with how many rescues? |
| Answers from documents | Is each claim supported? Was the right passage found? |

- **A/B test:** assign users by chance, and keep each user in one group. Decide on the measure and the number of cases before you start.
- **Don't stop early.** If you check each day and stop at the first "significant" result, you will often celebrate luck.
- **Keep guard measures.** A version that solves more must not cost twice as much or refuse more.
- **Thumbs are a hint.** Few people click, and they aren't typical. Edits, repeated questions and reopened cases say more.
- **Close the loop:** failure, label, new test case, fix.

## Worked example

A new prompt for a bank's help page is tested on half of the users. On day two, the new version leads: 71% of questions solved against 66%. The product owner wants to release it.

The plan says 4,000 cases in each group, and they have 300. They wait. After two weeks it is 68.4% against 68.1%, which is no real difference. The early lead was chance.

But a guard measure did change. Answers of the new version are 40% longer, and cost more. So the old prompt stays.

The sample of graded answers brings another result. Both versions fail often on questions about inheritance. Thumbs never showed it, because people in that situation rarely click. Twenty of these cases go into the test suite, and the next version is built for them.

## How to decide

> Could I explain before the test which result makes me release, and which makes me stop? If not, don't start it yet.

## Common trap

Optimising for thumbs up. You may get friendlier answers that are less correct.

## Try it

Pick one of your features. Name its main measure, one guard measure, and the sample that you would label each week.
