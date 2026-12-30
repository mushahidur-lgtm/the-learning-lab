Models get worse as the world changes. Monitoring tells you when, and retraining deals with it.

## What to know

- Data drift: inputs differ from the reference data. Prediction drift: outputs change. Concept drift: the link between them changes.
- Data quality checks find missing values, wrong types and values out of range.
- Real accuracy needs the true outcomes, which may arrive much later.
- Turn on data collection at the endpoint, then compare with training data or a recent period.
- When a limit is passed, Event Grid or an alert can start a retraining pipeline.
- A retrained model still needs the same tests before release.

## How to decide

> Drift without lost accuracy: watch. Lost accuracy: investigate, then retrain. Bad data: fix the source first.

## Common trap

Retraining automatically on bad data and releasing the result without a check.

## Try it

Choose three signals, their limits and the action for a price prediction model.
