Long conversations lose detail. Summaries blur numbers, and facts in the middle of a long input can be missed.

## What to know

| Problem | Help |
|---|---|
| A summary turns "€247.50 by 3 March" into "a refund soon" | A block of **case facts** outside the summary |
| Facts in the middle of a long input are missed | The main findings at the start, and clear headings |
| Tool results pile up | Keep only the fields that you need |
| Subagents return long texts | Ask for facts, sources and dates in fixed fields |

- **The API remembers nothing.** Each request needs the history that matters. If you leave out earlier messages, Claude doesn't know them.
- **A sliding window** keeps only the newest messages or results. It saves space, but drops what was said at the start. So important facts need a place of their own.
- **Descriptions of tools use space too**, in every request, even if no tool is called.
- **Several problems in one conversation:** keep a small record for each one, with its number, amount and status.
- If an agent at the end of the chain has little room, **change the ones before it**. They should send key facts, references and a score for relevance, not their whole reasoning.

## Worked example

A customer talks to an agent for 40 minutes, about two orders. Every request carries this block, above the summary:

```text
CASE FACTS
Customer: C-5512, prefers email
1. Order 7741: vase broken. Refund €247.50 promised by 3 March
2. Order 7803: not delivered. Carrier says "lost", 24 February
   New delivery offered, no answer yet
```

The summary may now say "we discussed two orders". The numbers stay exact.

`lookup_order` returns 42 fields, such as the weight of the box and the number of the warehouse. For a refund, five matter. The code removes the rest **before** the result goes into the conversation. After ten orders, that is 50 values and not 420.

At the end, the case goes to a report agent. The first version got 30 pages of chat and overlooked the lost parcel, which was mentioned on page 15. The second version begins with "Two open points", and then gives the details under headings.

## How to decide

> Would it matter if this value became "about" or "recently"? Then keep it as a fact, and don't leave it to a summary.

## Common trap

Trimming the tool results only when the conversation is already full. By then, Claude has carried them through every request.

## Try it

Write the block of case facts for a customer with two open problems.
