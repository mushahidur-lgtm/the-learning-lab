An endpoint is a stable address. Deployments behind it hold the model versions.

## What to know

- Online endpoints answer at once. Batch endpoints process large files and use compute only while running.
- Managed online endpoints handle the servers, scaling and security for you.
- An MLflow model needs no scoring script. Others need one with `init()` and `run()`.
- Test locally first, then read the logs with `az ml online-deployment get-logs`.
- Safe rollout: deploy green with no traffic, test it, mirror some traffic, move 10%, then all of it.
- Mirrored traffic goes to the new version, but users never see its answers.
- Rollback: set the traffic back to blue.

## How to decide

> Someone is waiting: online. Thousands of records overnight: batch.

## Common trap

Deleting the old deployment as soon as the new one takes all the traffic. Keep it until you are sure.

## Try it

Write the traffic steps for a release and the metric that would stop it.
