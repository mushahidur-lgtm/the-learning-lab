A cache read needs an identical prefix. Order the prompt from most stable to least stable.

## What to know

- The order is tools, system, messages. A change early on invalidates everything after it.
- You get up to four breakpoints. Put them where content stops being shared, for example after the company rules and after the customer's documents.
- Short prefixes below the model's minimum aren't cached.
- The default lifetime is 5 minutes, refreshed on use. An hour costs more to write.
- Skills keep know-how out of the prompt until it is needed.

## How to decide

> Read rarely: don't pay to cache it. Read many times within the lifetime: cache it.

## Common trap

Sorting tools differently on each call, or adding today's date near the top.

## Try it

Order the parts of a support prompt and mark two breakpoints. Say who shares each prefix.
