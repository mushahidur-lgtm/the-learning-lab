Application lifecycle management moves changes safely from development to production. AI adds data, prompts and models to the list.

## What to know

- Use separate development, test and production environments.
- Copilot Studio agents, connectors and actions travel in Power Platform solutions. Use managed solutions outside development, and pipelines to deploy.
- Use environment variables and connection references for values that differ.
- Foundry agents: keep definitions in Git and deploy through a pipeline with evaluation gates.
- Custom models: version the data, code, model and results together, and plan for retraining.
- Grounding and training data also need versions, owners and approval.
- Finance and supply chain apps and customer engagement apps have different deployment tools. Coordinate releases that affect both.

## How to decide

> For every part, ask: where is its source, how does it move, and how do we go back?

## Common trap

Editing the agent directly in production. The next deployment overwrites it.

## Try it

Make a table with a row for agent, prompt, knowledge and model: source, test, deploy, roll back.
