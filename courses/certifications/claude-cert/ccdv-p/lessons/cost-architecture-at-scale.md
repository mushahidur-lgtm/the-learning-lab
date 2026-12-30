At fleet level, small design choices become large bills. Model the cost before you choose.

## What to know

- Cost per task = calls × (input, cache and output tokens × their prices), plus retries.
- Routing: a cheap model takes easy requests and passes on the hard ones. Count the cost of wrong routing.
- Cascades: try the small model, check the answer, then escalate if needed.
- Track the cache hit rate by feature. A fall usually means the prefix changed.
- Set budgets for each customer, and decide what happens when one runs out.

## How to decide

> Compare cost per successful result at the required quality.

## Common trap

A cascade in which most requests escalate. You pay twice and wait longer.

## Try it

At what escalation rate does a cascade stop saving money? Work it out with two model prices.
