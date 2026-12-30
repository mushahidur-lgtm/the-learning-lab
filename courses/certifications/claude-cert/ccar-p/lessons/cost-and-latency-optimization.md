Read the telemetry, find where most of the money or time goes, and change that without going below the quality floor.

## What to know

- Low cache hit rate: look for something changing near the start of the prompt.
- High output tokens: lower the effort, limit the length, or ask for structured output.
- High input tokens: prune tool results and retrieve less.
- Many calls: combine steps or run them in parallel.
- Work nobody waits for: use batches.

## How to decide

> Rank options by saving, then by risk to quality. Re-run the evaluation after each change.

## Common trap

Switching to a cheaper model first. Caching or trimming may save more with no loss in quality.

## Try it

Your cache hit rate drops from 80% to 5% after a release. List three possible causes.
