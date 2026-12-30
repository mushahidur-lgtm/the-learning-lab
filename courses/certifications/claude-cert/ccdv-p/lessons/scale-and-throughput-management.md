At high volume one limit binds first: requests per minute, input tokens, output tokens or batch time.

## What to know

- Limits refill continuously (a token bucket), so steady traffic does better than bursts.
- For most limits, cached input reads don't count towards input tokens per minute. Caching adds capacity as well as saving money.
- Use a queue with priorities, and slow the producers when it grows.
- Give each customer a quota, so one can't use up everyone's limit.
- Move work that can wait to batches, which have separate limits.

## How to decide

> Compare use with each limit. The one nearest 100% is where to act.

## Common trap

Adding more workers when the token limit is the bottleneck. You only get more 429 errors.

## Try it

Work out which limit binds for 600 requests a minute at 5,000 input and 300 output tokens.
