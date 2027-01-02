A model that grades answers is a measuring tool. Check the tool before you trust its numbers.

## What to know

- **Let code grade what code can:** formats, sums, required fields. Use a judge for meaning and tone.
- **Calibrate against people.** Let experts label a sample, compare, and read the cases where the judge disagrees.
- **Agreement can mislead.** If nearly all answers are good, a judge that always says "pass" agrees with people most of the time. Look at how many bad answers it catches, or use Cohen's kappa, which removes agreement by chance.
- **First check people against people.** If two experts often disagree, the rubric is unclear. No judge can fix that.
- **One dimension at a time.** Ask about correctness, then tone, in separate calls. Describe each score with an example. Allow "can't tell".
- **Look for bias:** towards longer answers, the first position, or a certain style. Test it: change only that one thing, and see if the score moves.
- **Fix the version.** A new judge model is a new measuring tool. Run both on the same labelled set before you compare old and new scores.

## Worked example

A judge checks support answers. On 200 of them, it agrees with experts in 92% of cases. The team wants to use it as a gate. Then someone counts:

| | Judge: pass | Judge: fail |
|---|---|---|
| Expert: pass (180) | 180 | 0 |
| Expert: fail (20) | 16 | 4 |

The judge finds only 4 of 20 bad answers. The 92% comes from the many good ones. Kappa is about 0.31, far from its maximum of 1.

They read the 16 misses. In most of them, a polite answer names a wrong deadline. The rubric asked only, "Is this a helpful answer?" They split it: one question compares each date with the source, another rates the tone.

On a fresh set of 200, the judge finds 17 of 20. Now it may warn in the pipeline. It may block only after it has run beside human review for a few weeks.

## How to decide

> Would I let this judge block a release tomorrow? Only if I know how many bad answers it misses, and how many good ones it rejects.

## Common trap

Reporting one percentage of agreement. Ask for the number of bad answers that were found.

## Try it

Write a rubric with three levels for "every claim is supported by the source". Add one example to each level.
