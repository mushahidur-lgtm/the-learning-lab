Users notice two times: how soon something appears, and how soon it is finished. Different changes improve each.

## What to know

- Time to first token: a shorter or cached prompt, a faster model, less thinking first.
- Total time: fewer output tokens, fewer calls, tools run in parallel.
- Streaming improves how it feels, not the total.
- Pre-warm the cache for a large shared prefix before the busy period.
- Measure slow requests (p95), not only the average.

## How to decide

> Is the target about the first word or the finished result? Choose from the matching list.

## Common trap

Adding streaming when another program is the reader. It needs the whole answer anyway.

## Try it

Break an agent's 20 seconds into parts and find two calls that could run in parallel.
