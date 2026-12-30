A Foundry resource is the top level for security and deployments. Projects inside it separate teams or uses.

## What to know

- Give each project the access it needs, and keep production in its own resource.
- The Foundry roles were renamed. Foundry User, Foundry Project Manager and Foundry Owner replace names that began "Azure AI".
- Role limits apply only with Entra ID sign-in. A key gives full access, so turn off key access where you can.
- Use managed identities for the project and for apps.
- Use private endpoints for Foundry and for the storage, search and vault that it depends on.
- Deploy it with Bicep and the Azure CLI, using a parameter file for each environment.

## How to decide

> For each connection, ask: which identity, which role, which network path?

## Common trap

Making Foundry private while its storage account is still public.

## Try it

Draw the network and identity plan for one production project.
