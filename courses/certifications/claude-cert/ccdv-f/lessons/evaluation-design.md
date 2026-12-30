An evaluation answers one question: is this good enough for its purpose? Start from the goal, then choose the measure.

## What to know

- A golden set holds real, varied inputs with agreed answers, including difficult ones.
- Use code to grade what code can check: exact fields, valid JSON, a required tool call.
- Use a model as judge for tone or helpfulness, and check it against human labels first.
- Regression tests turn past failures into permanent checks.
- Behavioural checks ask whether the agent did the right things, not only whether the answer looked right.

## How to decide

> Prefer the simplest grader that measures the goal: code, then a model, then a person.

## Common trap

One average score. It can rise while an important group gets worse.

## Try it

Write five test cases for one feature: two normal, two edge cases and one that should be refused.
