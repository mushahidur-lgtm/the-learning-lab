Find the largest cost before you optimise. Each reply reports its usage in separate parts: fresh input, cache writes, cache reads and output. One of them usually dominates, and each has its own remedy.

## What to know

- **Fresh input dominates, and much of it repeats:** use prompt caching.
- **Output dominates:** lower the effort, or ask for less.
- **Nobody is waiting:** use batches, at half price.
- **Agents run too long:** give them a token budget, limit the turns, and prune old tool results.

How caching works:

- The cache matches an exact beginning, called the prefix, up to a **breakpoint**. One changed character early on, and everything after it is new.
- The order is always tools, then system, then messages. Put what never changes first.
- You can set up to four breakpoints. **Layered** ones follow how often things change: one after the tools and system prompt, one after a document. A **rolling** one moves to the end of the conversation with each turn.
- Writing costs 1.25 times the input price for a 5-minute cache, and 2 times for an hour. Reading costs a tenth, or less on the newest models.
- Very short prefixes aren't cached, and no error tells you. The minimum depends on the model.

## Worked example

A prefix of 20,000 tokens is used 100 times in five minutes. Count in units of the input price:

- Without caching: 100 × 20,000 = 2,000,000.
- With caching: one write, 20,000 × 1.25 = 25,000. Then 99 reads, 99 × 20,000 × 0.1 = 198,000. Together 223,000.

That is about 89% less for this part. It pays from the second call: 1.25 + 0.1 is less than 2. But if each call came an hour after the last, a 5-minute cache would always be empty, and you would pay 25% more.

## How to decide

> Calculate it: tokens × price × calls. Work on the largest number, and estimate the saving before you build anything.

## Common trap

Putting a date or a user's name at the top of the system prompt. The prefix is different each time, so nothing is ever read from the cache. Move it to the end.

## Try it

Look at the usage of one real request. Write down its four token counts, multiply each by its price, and name the one change that would save the most.
