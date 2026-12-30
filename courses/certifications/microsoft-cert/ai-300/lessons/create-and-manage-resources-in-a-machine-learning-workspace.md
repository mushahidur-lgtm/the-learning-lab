A workspace is the centre of Azure Machine Learning. It holds jobs, models, data links and compute.

## What to know

- A workspace depends on a storage account, Key Vault and Application Insights, and on a container registry once images are built.
- Datastores hold connections to storage. Use identity-based access where you can.
- Compute instance: one person's development machine. Compute cluster: scales for training and can go to zero nodes. Serverless compute: no cluster to manage.
- Low-priority nodes are cheaper but can be stopped at any time.
- Roles: Data Scientist can run work but not manage compute or the workspace. Compute Operator manages compute.
- Give compute a managed identity for reaching data.

## How to decide

> Writing code: instance. Training jobs: cluster or serverless. Serving: an endpoint.

## Common trap

Leaving compute instances running overnight. Set an automatic shutdown.

## Try it

List the resources, roles and compute for a team of three data scientists.
