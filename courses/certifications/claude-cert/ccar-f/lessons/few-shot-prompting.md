Examples show judgement that is hard to describe. They are the best tool when clear instructions still give uneven output.

## What to know

- Use 2 to 4 examples aimed at the ambiguous cases, not the easy ones.
- Show why one choice beat a reasonable alternative. This helps Claude generalise to new cases.
- Examples fix format as well: location, issue, severity, suggested fix.
- In extraction, examples from differently laid-out documents reduce invented or empty fields.

## How to decide

> Output format drifts or edge cases go wrong despite clear instructions: add examples. Instructions are unclear: fix those first.

## Common trap

Using several examples of the same easy case. They cost tokens and teach nothing new.

## Try it

Write two examples for a task you do often: one that should be flagged and one that looks similar but shouldn't.
