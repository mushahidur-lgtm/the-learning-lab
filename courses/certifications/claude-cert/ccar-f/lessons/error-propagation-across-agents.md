When a subagent fails, the coordinator can only recover if it knows what happened.

## What to know

- Report the type of failure, what was tried, any partial results and possible alternatives.
- Let the subagent handle brief failures itself. Pass up only what it can't solve.
- Keep "couldn't search" apart from "searched and found nothing".
- In the final report, mark which topics are well supported and which have gaps.

## How to decide

> After reading the error, could the coordinator choose between retry, reroute and carry on with a gap?

## Common trap

The two extremes: hiding the error as an empty success, or stopping the whole job because one source failed.

## Try it

Write a subagent's failure report after two of three sources timed out.
