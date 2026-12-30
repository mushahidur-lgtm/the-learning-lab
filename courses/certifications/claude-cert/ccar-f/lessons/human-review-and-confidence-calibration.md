A high overall score can hide a bad segment. 97% accuracy may include one document type that is wrong half the time.

## What to know

- Measure accuracy by document type and by field before you cut human review.
- Ask for confidence per field, then set thresholds using labelled examples.
- Keep sampling high-confidence results at random within each group, to catch new kinds of error.
- Send low-confidence, ambiguous or contradictory items to people first.

## How to decide

> Before automating a segment, ask what its own accuracy is, not the average.

## Common trap

Using the model's raw confidence as if it were a probability. It needs checking against labelled data.

## Try it

Choose a process with a good average score and name the segment most likely to be hiding a problem.
