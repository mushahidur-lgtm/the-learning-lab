A model that reviews its own work in the same session tends to agree with itself. A new instance doesn't carry that reasoning along.

## What to know

- **An independent instance** finds subtle problems better than "now check your work", and better than more thinking in the same session. Give it the code and the requirements, not the history of how the code was made.
- **Large reviews need several passes.** One pass for each file finds local problems. One more pass across the files finds problems between them, for example in how data is handed over.
- **Confidence for sorting.** In a separate pass, ask for a level of confidence with each finding. Use it to decide which findings a person looks at first. Don't use it to throw findings away without a check, because the model can be sure and wrong. First compare the levels with findings that people have judged.

These are three answers to three questions:

| Problem | Answer |
|---|---|
| The reviewer is biased | A separate instance |
| Too much to read at once | More passes |
| Too many findings for the people | Confidence, compared with real results |

## Worked example

A change with 18 files adds gift cards to a shop. Claude wrote it in one long session.

| Pass | Gets | Finds |
|---|---|---|
| 18 file passes, each a new instance | One file and the requirements | A missing check for an empty code |
| One pass across the files | The changed interfaces, and the findings so far | One file sends cents, another expects euros |
| One pass over the findings | All findings and the code | A confidence level for each |

The error with cents and euros is the serious one. Each file is right by itself, so no file pass could see it. The session that wrote the code didn't see it either. When asked, it answered: "I checked the amounts, they are consistent."

Sixteen findings are left. The team knows from old reviews that "low" is right in only one of three cases. So a person looks at those before anybody works on them, and the "high" ones go straight to the author.

## How to decide

> Is the reviewer biased? Use a separate instance. Is the work too large? Use more passes.

## Common trap

Three passes over the whole change, and reporting only what at least two of them found. Real bugs are often found only once, and would be lost.

## Try it

Design a review for a change with 12 files. Name the passes, and say what each one receives.
