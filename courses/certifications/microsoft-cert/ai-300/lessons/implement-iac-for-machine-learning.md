**Infrastructure as code** describes the platform in files. You can build it again, review each change, and keep test and production the same.

## What to know

**What to describe where**

- **Bicep** creates what lasts: workspaces, storage, networks and roles.
- The Azure CLI extension `ml` creates what you work with, from YAML files: jobs, components and endpoints.
- `az deployment group what-if` shows what a Bicep file would change. It changes nothing. A clean preview doesn't prove that the deployment will work.

**GitHub Actions without a password**

- Sign in with **OpenID Connect**. GitHub sends a short-lived token, and Azure trusts it because of a **federated credential** on an app or a managed identity.
- The workflow needs `permissions: id-token: write`.
- A GitHub **environment** with required reviewers holds a job back until someone approves. Until then, the job can't read that environment's secrets.

**Network**

- A **private endpoint** lets people reach the workspace from your network. Turn off public access as well, if nobody needs it.
- That covers the way **in**. The storage account, the vault and the registry need protection of their own.
- A **managed virtual network** controls the way **out** from the compute. Choose *allow internet outbound* or *allow only approved outbound*. You can't go back from the second to the first.
- Model monitoring doesn't work with *allow only approved outbound*. Know this before you choose.

**Git**

- Each person clones into their own folder and signs in to Git with an SSH key or a token.
- Files in the workspace's shared folder survive when a compute instance is deleted. Files on its local disk don't.
- A job started from a Git folder records the branch and the commit. Keep data and secrets out of Git.

## Worked example

Every pull request checks the platform. Every merge deploys it, after approval:

```yaml
permissions:
  id-token: write
  contents: read
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4
      - uses: azure/login@v2
        with:
          client-id: ${{ secrets.AZURE_CLIENT_ID }}
          tenant-id: ${{ secrets.AZURE_TENANT_ID }}
          subscription-id: ${{ secrets.AZURE_SUBSCRIPTION_ID }}
      - run: az deployment group create -g ml-prod -f main.bicep -p prod.bicepparam
      - run: az ml job create -f smoke-test.yml -g ml-prod -w ml-prod-ws
```

No client secret is saved, only three IDs. The environment `production` asks a colleague first. The last step runs a small job, because a deployed workspace is not yet a working one.

## How to decide

> Will it still be there next month? Bicep. Is it made again for each model? `az ml` with YAML. Does it need a secret? First ask if an identity can do it.

## Common trap

Fixing something in the portal and not in the code. The next deployment undoes it, and nobody remembers why it was there.

## Try it

Write the steps for a new test workspace: check, preview, approve, deploy, test job. Mark the step that stops a mistake.
