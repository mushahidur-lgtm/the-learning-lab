An **endpoint** is a stable address. Behind it, one or more **deployments** hold the model versions. So you can change the model, and the callers notice nothing.

## What to know

**Two kinds of endpoint**

| | Online | Batch |
|---|---|---|
| Answer | At once | Later, as files in storage |
| Input | In the request | A pointer to data |
| Compute | Always on, no zero | A cluster that can shrink to zero |
| Several deployments | Traffic in percent | One default |
| Sign-in | Key, token or Entra ID | Entra ID only |

- **Managed online endpoints** look after machines, updates and monitoring. Kubernetes online endpoints run on a cluster that you look after.
- Use three instances or more for high availability.
- **Autoscale** comes from Azure Monitor: by metric, such as CPU, or by schedule.
- A batch endpoint can also hold a whole **pipeline**, not only a model.

**Scoring script**

An MLflow model needs none. Other models need `init()`, which runs once and loads the model, and `run()`, which answers each request.

**Test and find faults**

- Deploy locally with `--local`. It needs Docker.
- Read the logs with `az ml online-deployment get-logs`. If the model never arrived, look at the container `storage-initializer`.
- *OutOfQuota* means too little quota, disk or memory. *ImageBuildFailure* means a problem in the environment.

**Safe rollout**

- Call the new deployment by name while it has 0% of the traffic.
- **Mirrored traffic** copies real requests to it. Users still get the old answers. It goes to one deployment, 50% at most, and not on Kubernetes.
- Then move real traffic in steps. **Rollback** means sending the traffic back.

## Worked example

Version 2 of a price model ("green") replaces version 1 ("blue"):

```bash
# 1. Test green by name, with no traffic
az ml online-endpoint invoke -n prices --deployment-name green -r sample.json
# 2. Copy 10% of real requests. Users see only blue.
az ml online-endpoint update -n prices --mirror-traffic "green=10"
# 3. Stop the copy, then give green real users
az ml online-endpoint update -n prices --mirror-traffic "green=0"
az ml online-endpoint update -n prices --traffic "blue=90 green=10"
# Trouble? Roll back.
az ml online-endpoint update -n prices --traffic "blue=100 green=0"
```

In step 2, the logs show that green needs 900 ms, and blue 200 ms. No user has felt it. The team fixes green and starts again. Blue stays until green has worked with all the traffic for a week.

## How to decide

> Is someone waiting for the answer? Online. Are there many files, and time until the morning? Batch. Could the new version be slow or fail? Mirror first.

## Common trap

Deleting the old deployment as soon as the new one has all the traffic. Then there is nothing to go back to.

## Try it

Write the steps for your next release. For each one, name the number that would make you stop.
