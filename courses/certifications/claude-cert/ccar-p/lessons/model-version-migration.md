Models are retired on published dates. Migration is a planned project with a test result at the end.

## What to know

- Read the retirement date and the migration notes for changed parameters and behaviour.
- Run your regression suite on the new version with the old prompts.
- Then choose: keep the pinned version for now, adjust prompts, set new evaluation baselines, or defer.
- Roll out gradually and keep a way back while the old model still exists.

## How to decide

> Time left and test results decide. Plenty of time with failures: re-tune. Little time: fix the critical failures first.

## Common trap

Pinning a version and forgetting it until requests start to fail.

## Try it

Write a migration timeline that ends four weeks before a retirement date.
