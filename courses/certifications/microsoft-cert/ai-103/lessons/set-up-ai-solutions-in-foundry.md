A good setup can be built again from files, has enough capacity, and refuses a release that makes the answers worse. Portal clicks are fine for a first try, but not for production.

## What to know

**Infrastructure**

- A **Foundry resource** holds the settings for security, networking and deployments. **Projects** inside it separate the work of teams.
- Describe resources and deployments in code, with Bicep or Terraform. Then test and production come from the same files with different parameters.

**Deployment types**

| Need | Type |
|---|---|
| Changing traffic, pay per token | Standard |
| Steady, heavy traffic and steady response times | Provisioned |
| Large jobs that can wait up to 24 hours | Batch |

- **Global** types may process data in any region. **Data Zone** types stay in a zone such as the EU. Regional types stay in one region.
- Provisioned capacity is measured in **PTUs**. PTU quota is only a limit. It doesn't promise that the region has capacity free.
- **Spillover** sends requests that a full provisioned deployment can't take to a standard deployment of the same model.

**Model versions**

A standard deployment has an upgrade policy: move to each new default, move when the current version expires, or opt out. With the last one you upgrade by hand. If you don't, the deployment stops working when the model retires.

**CI/CD**

- The pipeline signs in with **OpenID Connect**, so no secret is stored in it.
- An **evaluation** runs on a fixed set of questions. Below the agreed score, the release stops.

## Worked example

An insurer deploys a claims agent from GitHub. The sign-in step stores no password:

```yaml
permissions:
  id-token: write
  contents: read
steps:
  - uses: azure/login@v2
    with:
      client-id: ${{ vars.AZURE_CLIENT_ID }}
      tenant-id: ${{ vars.AZURE_TENANT_ID }}
      subscription-id: ${{ vars.AZURE_SUBSCRIPTION_ID }}
```

Azure trusts this repository through a federated credential. The pipeline then does four things:

1. It builds the test environment from Bicep files.
2. It creates the new agent version there.
3. It runs 200 saved questions on the old and the new version, and compares the scores.
4. If the new one isn't worse, the same files go to production.

The traffic is steady by day, with a short peak at noon. So the insurer chooses a provisioned deployment for the daily level, and spillover for the peak.

## How to decide

> Uneven traffic: Standard. Steady and heavy: Provisioned, with spillover for peaks. Nobody is waiting: Batch.

## Common trap

Opting out of model upgrades and then forgetting about it. It feels safe, because nothing changes. But a model has a retirement date, and on that day the calls fail. Put the date in the calendar and test the next version early.

## Try it

Take an app that you know. Write down its deployment type, its upgrade policy and the score that stops a release. Then describe what happens to it on the day its model retires.
