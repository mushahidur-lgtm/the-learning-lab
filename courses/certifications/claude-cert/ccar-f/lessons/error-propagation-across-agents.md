When a subagent fails, the coordinator can only help if it knows what happened.

## What to know

A useful error report has four parts:

| Part | Example |
|---|---|
| Kind of failure | Timeout after three tries |
| What was tried | Search for "glass recycling rates 2024" in the statistics database |
| Partial results | Two of five regions |
| Other ways | The yearly reports of the regions |

- **Short failures stay local.** The subagent tries again itself. It passes on only what it can't solve.
- **"Couldn't search" and "found nothing" are different.** The first needs a decision about another try. The second is a result.
- **General messages hide what matters.** "Search unavailable" doesn't say if half of the work is already done.
- **The final report names its gaps.** Mark which parts are well supported, and which are thin because a source was missing.

Two extremes are both wrong: hiding a failure as an empty success, and stopping everything because one source failed.

## Worked example

Four subagents collect data about recycling in a country. One of them can't reach its database.

| It returns | What the coordinator does |
|---|---|
| An empty list, marked as a success | Writes that there is no data about glass. **Wrong** |
| An exception that ends the program | Loses the work of the other three |
| "Search failed" | Can only guess: try again, or give up? |
| The four parts from above | Sends a new task: "Read the yearly reports of the three missing regions" |

With the last one, two of the three regions are found. The coordinator decides that this is enough, and says so in the report:

```text
Paper and plastic: well supported, all regions.
Glass: four of five regions. The database was not
available, so these figures come from yearly reports.
No figure for the north.
```

The reader now knows how much to trust each part. Without the last sentence, a missing region would look like a region without recycling.

## How to decide

> After reading the error, can the coordinator choose between another try, another way and a gap? If not, something is missing in the report.

## Common trap

Trying again many times and then returning only "unavailable". The attempts were right. The message throws away everything that the subagent learned.

## Try it

Write the report of a subagent that got answers from one of three sources before the time ran out.
