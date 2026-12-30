One limit usually holds a system back. Improve that one and damage the others as little as possible.

## What to know

- Accuracy limited by missing passages: improve retrieval before you change the model.
- Accuracy limited by reasoning: raise effort or the model tier.
- Slow first token: use caching, a shorter prompt and streaming.
- Slow overall: reduce output, run tools in parallel, or cut the number of calls.

## How to decide

> Measure each stage first. The right change targets the largest stage and costs the least elsewhere.

## Common trap

Retrieving more documents to improve accuracy when the correct passage was already there.

## Try it

For a system that takes nine seconds, split the time by stage and choose one change.
