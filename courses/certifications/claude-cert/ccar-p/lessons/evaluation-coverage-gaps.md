When a failure reaches production, the test suite missed a dimension or a type of case.

## What to know

- Dimensions: accuracy, groundedness, latency, cost, safety, security.
- Grading targets: the final answer, each step, tool use and the retrieved passages.
- Correct answers can hide poor grounding. Good answers can hide a doubled cost.
- Add the missing metric and the failing case, then check that the suite would now catch it.

## How to decide

> Ask which number would have been red before the release. If there isn't one, that is your gap.

## Common trap

Adding more cases of a kind you already test well.

## Try it

Take a real incident and write the metric, the threshold and the test case it calls for.
