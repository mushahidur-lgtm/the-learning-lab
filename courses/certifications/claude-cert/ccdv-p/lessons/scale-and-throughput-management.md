At high volume, one limit is reached first. Find out which one before you spend money on the others.

## What to know

- **Three limits for each model class:** requests, input tokens and output tokens, each per minute. They belong to the whole organisation.
- **They refill continuously.** Steady traffic fits better than bursts. A sudden jump can be refused even below your limits.
- **Cached input mostly doesn't count.** On most models, tokens read from the cache don't count towards the input limit. Writing them does.
- **`max_tokens` is free for the limit.** Only real output counts.
- **Queue and push back.** Put urgent work first. When the queue grows, slow down or refuse at the entrance, and not at the end.
- **Protect customers from each other.** Give each tenant a quota in your own system. Workspaces can have limits of their own too.
- **Batches have separate limits.** They cost half, take up to 24 hours, and return results in any order, so match them by their id.

## Worked example

A service plans for 600 requests a minute, each with 5,000 input and 300 output tokens. Its limits are 1,000 requests, 2,000,000 input tokens and 400,000 output tokens a minute.

| Limit | Needed | Used |
|---|---|---|
| Requests | 600 | 60% |
| Input tokens | 3,000,000 | 150% |
| Output tokens | 180,000 | 45% |

Input binds. Adding workers only brings more 429 errors. But 4,000 of the 5,000 input tokens are the same rules each time. Once they are cached, 1,000 tokens for each request count: 600,000 a minute, or 30%.

Now requests bind, at 60%. The next improvement would be a different one: fewer, larger requests, or moving the nightly reports into a batch.

One customer then sends 400 requests a minute. Without quotas, everyone else would wait. With a quota of 150, only that customer's queue grows.

## How to decide

> Divide what you need by each limit. The highest percentage is where to act. Then calculate again, because another limit takes its place.

## Common trap

Adding workers when tokens are the limit. More workers ask for more, and get the same.

## Try it

Your nightly job needs 40,000 requests before 7:00. What would you check first: requests, tokens, or whether it can be a batch?
