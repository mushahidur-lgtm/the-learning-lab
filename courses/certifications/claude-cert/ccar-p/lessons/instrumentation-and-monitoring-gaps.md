If a failure went unnoticed, some signal was missing. Find the signal that would have changed first.

## What to know

- Server health can be perfect while answers are wrong. Error rates don't measure quality.
- Record model, prompt version, tool calls, tokens, stop reason and retrieved sources on each trace.
- In multi-agent systems, link every step with one trace ID.
- Sample live outputs for quality, and alert on changes in refusals, empty results and cost.

## How to decide

> Ask what was different on the day it began, and which chart would have shown it.

## Common trap

Adding more logs with no alert or owner. Nobody will look at them.

## Try it

Take a silent failure, such as a retriever returning nothing, and define the metric, threshold and owner.
