Choose the cheapest model that meets your quality bar on your own tests, within your time limit. Then plan for the day that the model changes, because it will.

## What to know

- The tiers, as of January 2027:
  - **Haiku:** the fastest and cheapest. Sorting, extraction, routing and screening at high volume.
  - **Sonnet:** a balance of speed and ability. A good start for most applications.
  - **Opus:** long agent work, hard coding, and knowledge work with many steps.
  - **Fable:** the hardest reasoning, at the highest price.
- Write down the **binding constraints** first: a time limit, a budget, a region, a feature that you must have. A model that breaks one is out, however good it is.
- Try another **effort** level before another model. It is a smaller change.
- Mix tiers. A small model can sort the requests and pass only the hard ones on.
- Compare the **cost of a finished task**, not the price of a token. A cheap model that needs three attempts may cost more.
- A new model can behave differently with the same prompt. It may follow instructions more literally, or reject a setting that used to work.
- Anthropic gives at least 60 days' notice before it retires a public model. After that date, requests fail with a 404 error.

## Worked example

A shop answers 50,000 questions a day. Replies must start within two seconds. The team tests three models on 300 real questions, with 92% correct as the bar.

Opus scores 97% and is too slow. Sonnet scores 95% in time. Haiku scores 93% in time, for a fraction of the price. Haiku wins: it meets the bar and both limits. The two extra points from Sonnet aren't needed, except for refunds, where a mistake is expensive. Those are routed to Sonnet.

## How to decide

> List the hard limits first and remove every model that breaks one. Of those that pass your own tests, take the cheapest.

## Common trap

Choosing by public benchmarks, or by habit, and never testing your own task. A benchmark measures somebody else's work.

## Try it

Write an upgrade plan for one application: the test set, the pass mark, the share of traffic that gets the new model first, what you will watch, and how you go back.
