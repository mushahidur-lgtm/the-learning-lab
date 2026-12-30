Hard failures cross several turns, agents or systems. Separate the layers and test each one.

## What to know

- Model: same input, poor output. Harness: wrong history, lost results or bad loop logic.
- Tools: wrong or slow data. Data: missing or out-of-date sources.
- For random failures, repeat the same input many times and measure the rate.
- Replay the run with one part replaced by a known good value.
- Refusals and grounding failures are separate classes with separate fixes.

## How to decide

> Replace one layer at a time with a fixed response. If the failure stops, you have found the layer.

## Common trap

Declaring it fixed after one good run. A problem that occurs 5% of the time usually looks fixed.

## Try it

Plan how you would reproduce a failure that happens once in 30 runs. How many runs would show it is gone?
