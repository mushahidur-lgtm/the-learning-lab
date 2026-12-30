Work through the trace in order. The first step with a wrong output holds the cause. Later errors usually follow from it.

## What to know

- Right passage missing: retrieval failure.
- Right passage present and ignored: prompt or context failure.
- Claim with no source: hallucination.
- Tool returned an error or odd data: tool or subagent failure.
- Everything fine but the reasoning is weak: model mismatch.

## How to decide

> At each step ask: given this input, was the output reasonable? Stop at the first "no".

## Common trap

Fixing the last step because that is where the user saw the problem.

## Try it

Write a short checklist you could use on any failed trace.
