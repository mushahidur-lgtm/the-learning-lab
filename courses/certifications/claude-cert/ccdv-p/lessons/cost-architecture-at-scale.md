At scale, cost is a design decision. Know what one solved task costs, and what makes it grow.

## What to know

- **Model the whole task:** number of calls, tokens in, tokens out, retries, tools, checks. Divide by solved tasks, not by requests.
- **Forecast with ranges.** In agents, the number of turns varies most. Each turn sends the earlier text again.
- **Routing:** choose the model at the start, by type of task. **Cascade:** try a small model, check, and pass the hard cases on.
- **A cascade can lose money.** The cases that are passed on pay twice. It needs a check that is cheap and reliable.
- **Caching** pays when the same beginning returns before the cache expires. Writing costs more than normal input, and reading far less. Look for what changes near the front if reads stay low.
- **Batch** costs half, for work that can wait up to a day.
- **Budgets for each customer** need to be enforced in your system: warn, slow down, use a cheaper path, then stop. A report after the month isn't a limit.

## Worked example

A company reads 100,000 documents a month. The large model costs $0.010 for each, so $1,000. The small one costs $0.002. The prices are invented, to keep the sums easy.

**Cascade:** the small model reads everything for $200. A check in code finds missing or strange fields. Those documents go to the large model.

| Passed on | Small | Large | Total |
|---|---|---|---|
| 30% | $200 | $300 | $500 |
| 60% | $200 | $600 | $800 |
| 80% | $200 | $800 | $1,000 |

At 80%, nothing is saved. The general rule: a cascade pays only while the share passed on is below 1 minus small divided by large. Here that is 1 − 0.2 = 80%, before the cost of the check.

On real documents, 30% are passed on. Invoices need it in 8% of cases, and handwritten forms in 90%. So the team adds routing: forms go straight to the large model. And because nobody waits for the results, all of it moves to batches, at half the price.

## How to decide

> Known to be hard: route it directly. Unknown, but easy to check: cascade. Nobody waits: batch. Same beginning again and again: cache.

## Common trap

Comparing prices for each token. A cheaper model that needs three attempts and a human is the expensive one.

## Try it

Calculate one solved task in your system, with retries. Which part would you reduce first?
