An evaluation answers one question: is this good enough for its purpose? Start from the goal, turn it into something you can measure, and only then choose how to grade it.

## What to know

- A good goal is specific and measurable. "At least 95% of invoices have the right total" can be tested. "Good answers" can't.
- A **golden set** holds real, varied inputs with agreed answers. Include difficult cases, rare groups and requests that should be refused.
- **Code graders** check what code can check: an exact field, valid JSON, a required tool call. They are fast, cheap and give the same result each time.
- **A model as judge** grades what code can't, such as tone or helpfulness. Give it a clear scale with examples, and ask about one thing at a time. A different model than the one being tested is a safer judge.
- **Calibrate the judge.** Let people label a sample, compare, and improve the instructions until the judge agrees with them often enough. Check again after you change the judge.
- **People** decide where the stakes are high or the standard is new.
- **Regression tests** turn each past failure into a permanent check.
- **Behavioural checks** look at what the agent did: the right tool, no forbidden action, a question when a fact was missing.
- Choose the measure that fits the cost of a mistake. If a missed fraud case is expensive, watch recall, not only accuracy.

## Worked example

A bank sorts messages into "urgent" and "normal". Only 3% are urgent. A new prompt scores 97% accuracy, and the team is pleased.

Then someone looks at each group. The prompt calls everything "normal". It misses every urgent message and still scores 97%. The team now reports recall for urgent messages, with a target of 95%, and adds the missed messages to the golden set.

## How to decide

> Prefer the simplest grader that measures the goal: code first, then a model, then a person.

## Common trap

Trusting one average score. It can rise while an important group gets worse, so report the groups separately.

## Try it

Write five test cases for one feature: two normal, two difficult and one that should be refused. For each, say which grader you would use, and what counts as a pass.
