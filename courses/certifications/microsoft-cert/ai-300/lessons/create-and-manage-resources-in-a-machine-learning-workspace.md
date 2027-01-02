An Azure Machine Learning **workspace** is the centre of a project. It holds jobs, models, links to data, and compute.

## What to know

**The workspace and what it needs**

- It depends on a **storage account**, a **Key Vault** and **Application Insights**. A **container registry** is added when the first custom image is built.
- The default storage account can't be a premium account or one with a hierarchical namespace (Data Lake Gen2). Those can still be added as extra datastores.
- One workspace for each project keeps costs and access apart.

**Datastores**

A datastore saves the connection to a storage service, so that code doesn't need it.

- **Credential-based:** the key is saved with the workspace. Everyone who may read the workspace can get that key, even with the **Reader** role.
- **Identity-based:** nothing is saved. Azure checks the identity of the user or of the compute.

**Compute**

| Compute | Use |
|---|---|
| Compute instance | One person's development machine |
| Compute cluster | Shared jobs; grows, and can shrink to zero |
| Serverless compute | Jobs with no cluster to create or manage |

- Set a cluster's minimum to **0 nodes**, and an instance to **shut down when idle**.
- Cheap machines that can be taken away are now **Spot** machines. The old low-priority type was retired in March 2026. The price changes, and nothing is paid back when a machine is taken.

**Access**

- **AzureML Data Scientist** does everything in a workspace, except create or delete compute and change the workspace itself.
- **AzureML Compute Operator** manages compute. Give both roles to people who should help themselves.
- Give roles to Microsoft Entra **groups**, not to single people.
- A cluster has its own **managed identity**. To read data, it needs at least Storage Blob Data Reader.

## Worked example

A team of four trains one model a week on private customer data. Their cluster is described in a file:

```yaml
$schema: https://azuremlschemas.azureedge.net/latest/amlCompute.schema.json
name: train-cpu
type: amlcompute
size: STANDARD_DS3_v2
min_instances: 0
max_instances: 4
idle_time_before_scale_down: 120
identity:
  type: system_assigned
```

`az ml compute create -f cluster.yml` creates it. Between jobs it costs nothing, because it shrinks to zero two minutes after the last job. The cluster's identity gets Storage Blob Data Reader on the customer data, and the datastore saves no key. So a reader of the workspace can see that the data exists, but can't open it.

## How to decide

> One person writing code: compute instance. A job with nothing special: serverless. A job that needs a fixed size, or its own identity and network: cluster.

## Common trap

Thinking that Reader is harmless. In a workspace with credential-based datastores, a Reader can take the key and go straight to the storage.

## Try it

List the roles, datastores and compute for three data scientists and one auditor. Then check: what could the auditor copy?
