A Foundry resource holds projects, model deployments and connections. Plan it so that environments stay separate and can be rebuilt.

## What to know

- Separate development, test and production, with their own access and quotas.
- Deployment types: Global Standard for most work, data zone or regional for location rules, provisioned for steady high volume, batch for work that can wait.
- Pin model versions where behaviour matters, and plan upgrades.
- Describe infrastructure in Bicep or Terraform, not by clicking in the portal.
- In CI/CD, deploy the app and agent definitions, run evaluations, and stop if quality falls.

## How to decide

> Residency rules limit your deployment type first. Then compare volume and cost.

## Common trap

A pipeline that tests the code but never the model's answers.

## Try it

Sketch a pipeline with a build, an evaluation gate and an approval before production.
