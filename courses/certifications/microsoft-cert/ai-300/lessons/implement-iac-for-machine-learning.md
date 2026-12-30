Infrastructure as code lets you rebuild the platform, review changes and avoid differences between environments.

## What to know

- Bicep declares workspaces, compute and networks. `what-if` shows the changes before you deploy.
- The Azure CLI `ml` extension creates jobs, components and endpoints from YAML files.
- GitHub Actions should sign in with OpenID Connect (a federated credential), not a stored password.
- Protect production with a GitHub environment that needs approval.
- Limit network access with private endpoints and a managed virtual network. Turn off public access if it isn't needed.
- Use branches and pull requests, and keep data and secrets out of Git.

## How to decide

> Resources that last: Bicep. Jobs and models: `az ml` with YAML.

## Common trap

Fixing something in the portal and forgetting the code. The next deployment undoes it.

## Try it

Outline a workflow: validate Bicep, preview, approve, deploy, run a test job.
