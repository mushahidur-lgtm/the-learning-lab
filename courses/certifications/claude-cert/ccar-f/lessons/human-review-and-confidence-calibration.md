A good total can hide a bad part. "97% correct" may include one type of document that is wrong half the time.

## What to know

- **Measure by part.** Look at each type of document and each field, before people check less.
- **Ask for confidence for each field**, not for the whole document. A name can be clear while the amount is smudged.
- **Calibrate.** A score of 0.9 means nothing by itself. Compare the scores with examples that people have labelled, and then choose the limit.
- **Keep checking the "safe" ones.** Take a random sample from each group of results with high confidence. This measures the real rate of errors, and finds new kinds of error.
- **Use people where they matter most:** low confidence, unclear documents, and sources that contradict each other.

A **stratified** sample takes some cases from every group. A simple random sample may contain no case from a small group.

## Worked example

A city reads 10,000 forms a month. The total looks good:

| Type | Share | Correct |
|---|---|---|
| Typed forms | 90% | 99% |
| Scanned forms | 8% | 95% |
| Handwritten forms | 2% | 55% |
| **All** | 100% | **97.8%** |

The manager wants to stop all checks, because of the 97.8%. But of 200 handwritten forms, 90 are wrong.

Then they look at the fields of the typed forms. Names are right in 99.9%, and dates of birth in 98%, because day and month are sometimes swapped.

Next, they compare the confidence with 500 labelled forms:

| Score for the date | Really correct |
|---|---|
| Above 0.95 | 99.7% |
| 0.80 to 0.95 | 91% |
| Below 0.80 | 60% |

The plan: typed forms pass without a check if each field is above its limit. All handwritten forms go to a person. Each week, 50 passed forms **from each type and score group** are checked anyway. In the third week, this sample shows a new form from another office, in which two fields have changed places. All its scores were high.

## How to decide

> Before you automate a part, ask how good that part is, not how good the average is.

## Common trap

Treating the model's score as a probability. Until you have compared it with labelled data, it is only a number.

## Try it

Take a process with a good average. Name the group that most likely hides a problem, and say how you would check it.
