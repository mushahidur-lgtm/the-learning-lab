Production deployment is a choice of model, hosting type and plan for change.

## What to know

- Serverless API: pay per token with no servers. Managed compute: the model runs on machines you pay for by the hour.
- Compare models on your own data for quality, speed and cost, not only on public tables.
- Provisioned throughput units (PTUs) reserve capacity. They suit steady, high volume and give stable response times.
- Work out PTUs from peak requests and from input and output tokens. Send the overflow to a standard deployment.
- Pin the version, test the new one beside it and move traffic gradually.
- Watch retirement dates.

## How to decide

> Traffic that varies: pay per token. Constant and high: compare the cost of PTUs. Special open model: managed compute.

## Common trap

Buying PTUs for average traffic and then failing at the peak.

## Try it

Estimate peak tokens per minute for an app with 200 users and choose a deployment type.
