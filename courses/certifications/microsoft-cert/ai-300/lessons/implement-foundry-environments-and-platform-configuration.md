A Microsoft **Foundry resource** is the top level: security, network and model deployments. **Projects** inside it give each team a place to work.

## What to know

**Structure**

- Projects share the resource's model deployments and connections, but have their own agents, files and evaluations.
- Storage, Key Vault and Azure AI Search stay **separate resources**. They have their own roles and networks.
- Keep production in its own resource, so that tests can't touch it.

**Roles**

| Role | What it allows |
|---|---|
| Foundry Agent Consumer | Call agents only |
| Foundry User | Build in a project; deploys no models |
| Foundry Project Manager | Also publish agents, and give others Foundry User |
| Foundry Account Owner | Manage resources and models, but not build |
| Foundry Owner | Both |

- The names changed. "Azure AI User" is now Foundry User, and so on.
- **Azure AI Developer** is the wrong role here. It belongs to Azure Machine Learning and the old hubs.
- Roles count only for sign-in with Microsoft Entra ID. A **key** gives full access, so turn keys off.
- Give the project a **managed identity**. That identity needs its own roles on the search service and the storage.

**Network**

- Set public access to *Disabled*, and add a **private endpoint**. The name must then lead to the private address, through a private DNS zone.
- Test this from inside the network with `nslookup`. A public address in the answer means that DNS is wrong.
- Removing the private endpoint doesn't make the resource public again. That is a separate setting.
- Agents reach private data through a **subnet** given to the Agent Service.

**Deploy with Bicep**

The person who deploys and the identity that runs later need different roles. After the deployment, give the project's identity its roles on the data. Without them, everything is there and nothing works.

## Worked example

An insurance company describes its production resource:

```bicep
resource foundry 'Microsoft.CognitiveServices/accounts@2025-06-01' = {
  name: foundryName
  location: location
  kind: 'AIServices'
  sku: { name: 'S0' }
  identity: { type: 'SystemAssigned' }
  properties: {
    allowProjectManagement: true
    customSubDomainName: foundryName
    disableLocalAuth: true
    publicNetworkAccess: 'Disabled'
  }
}
```

`disableLocalAuth` turns the keys off. Development uses the same file with other parameters. On the first day, a tester gets the error 403, although they have the role Foundry User. `nslookup` shows a public address: the private DNS zone wasn't linked to the tester's network. Nobody changes a role, and the link solves it.

## How to decide

> For each connection, ask three things: **which identity** calls, **which role** does it have on the target, and **which way** does the network take?

## Common trap

Making Foundry private and forgetting the storage account behind it. The documents are then still open to the internet.

## Try it

Draw one production project with its search service and storage. Write the identity, the role and the network path on each line.
