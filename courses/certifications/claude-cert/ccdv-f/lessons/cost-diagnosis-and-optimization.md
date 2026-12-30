Find the biggest cost before you optimise. Usage figures separate input, cache writes, cache reads and output.

## What to know

- Large repeated prefix: prompt caching. A 5-minute write costs 1.25 times the input price, a 1-hour write 2 times, and a read about a tenth or less.
- Work that can wait: the Batches API at half price.
- Long outputs: lower effort or ask for less.
- You get up to four cache breakpoints. Put stable content first: tools, then system, then messages.
- For a conversation, let the breakpoint move forward with each turn.

## How to decide

> Calculate it: tokens × price × calls. Work on the largest number.

## Common trap

Putting a timestamp at the top of the system prompt. The prefix changes each time, so nothing is read from the cache.

## Try it

A 20,000-token prefix is used 100 times in five minutes. Work out the input cost with and without caching.
