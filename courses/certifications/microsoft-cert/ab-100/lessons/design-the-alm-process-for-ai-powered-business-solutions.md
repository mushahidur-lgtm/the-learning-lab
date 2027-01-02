**Application lifecycle management** (ALM) brings a change safely from development to production. With AI, prompts, knowledge and models are changes too.

## What to know

**Three environments:** development, test, production. Change only in development. Move the same tested version through all three.

**Copilot Studio**

- Agents, flows and connectors travel in a **solution**. Export it as **managed** for test and production. **Pipelines** do the transport.
- **Environment variables** hold values that differ. **Connection references** do the same for connections. Secrets stay in Key Vault.
- Some settings don't travel: Application Insights, manual authentication, channels, sharing, and the connections themselves. Put them on a checklist.
- A change made directly in production lies in an **unmanaged layer** on top. It hides what the next deployment brings, until someone removes the layer. Managed Environments can block such changes.
- A new model version is a release too. Test it before production gets it.

**Foundry Agent Service.** Each saved change is a **version**. Keep definitions and code in Git. A pipeline runs the evaluation and publishes only when it passes. To go back, use the earlier version.

**Custom models.** Version data, code, parameters and results together. Register the model, release it in steps, watch it, and decide when to train again.

**Data for AI.** Knowledge, test sets and training data need an owner, a version and an approval. Uploaded files don't change by themselves. Files connected from OneDrive or SharePoint do.

**Dynamics 365**

| Apps | What travels |
|---|---|
| Customer experience and service | Solutions, like all Power Platform apps |
| Finance and supply chain | Code in **deployable packages**. Agents and Copilot parts in solutions in Dataverse |

If a feature touches both, plan one release with a fixed order and one way back. Environments for finance and operations can be made in the Power Platform admin center.

## Worked example

A service agent works well in test. In production, three things go wrong in one week:

| Problem | Cause | Lasting fix |
|---|---|---|
| It reads the test SharePoint | The address was written into the agent | Environment variable |
| No telemetry | Application Insights doesn't travel | Checklist after deployment |
| A new greeting doesn't appear | Someone changed it in production in spring | Remove the unmanaged layer, block changes there |

The team also writes down the way back: import the last managed version, which they keep for each release. The old knowledge files are kept with it, because the old agent with new files was never tested.

## How to decide

> For each part, ask: where is its source, how does it move, who tests it, and how do we go back?

## Common trap

A "small" change to an instruction directly in production. It was never tested, and later it hides the real release.

## Try it

Make a table with agent, prompt, knowledge, model and connection. Write for each: source, how it moves, test, way back.
