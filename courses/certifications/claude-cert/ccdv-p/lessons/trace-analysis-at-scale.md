Nobody can read a million traces. Sample them well, group them, and look for what the failures share.

## What to know

- **Head sampling** decides at the start, for example 1% of all traces. It is cheap, but it can't know which traces will fail.
- **Tail sampling** decides at the end. It can keep all errors, slow runs and expensive runs. It needs more memory and care.
- **Keep a random share of normal traces as well.** Without them you can't say what is unusual, or how often something happens.
- **Correct for the sample.** If you keep all failures and 1% of successes, the kept traces don't show the true rate.
- **Compare groups:** version, customer, tool, language, input length, time of day.
- **Count before you fix.** An ugly trace isn't always a common one.
- **Then read.** Numbers show where a problem is. Ten raw traces often show why.

## Worked example

"Not found" answers rise from 3% to 6%. In one day, 3,000 of 50,000 questions end that way. Reading single traces shows nothing strange.

The team groups them:

| Group | Questions | Not found | Rate |
|---|---|---|---|
| German | 10,000 | 1,900 | 19% |
| Other languages | 40,000 | 1,100 | 2.75% |

The language is the lead. Next, they split the German questions by product. Two products make up nearly all of them. Both got new manuals last week, in English only.

Without the normal traces, they would have seen only that "many failures are German". They needed the number of all German questions to know that the rate is high, and that German isn't just a large group.

They then read twelve traces, see English passages with low scores, and have the cause. The fix is a missing translation, not a prompt.

## How to decide

> What is common among failures and rare among successes? That is your lead. If it is common in both, it isn't the cause.

## Common trap

Looking only at complaints. Silent failures don't complain, and complaints don't tell you the true rate.

## Try it

Answers got slower for some users. Name four groups that you would compare, in which order, and why.
