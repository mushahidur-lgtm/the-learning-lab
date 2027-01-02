Start with the business process. Then ask if an agent is the right tool, and if the data is ready for it.

## What to know

**Does it need an agent?**

| The work | Use |
|---|---|
| Fixed steps, the same input always gives the same result | Normal automation, such as a flow |
| People need answers from company texts, and nothing happens after that | Search with generated answers (**RAG**) |
| A forecast, a class or something unusual in numbers | A prediction model, **nongenerative AI** |
| Someone must understand a free request, choose steps and act | An **agent** |

- In **task automation**, the agent does work in other systems. In **data analytics**, it answers questions about trusted data. In **decision-making**, it prepares a choice, and a person decides when a mistake would be costly.
- Microsoft's advice is to take the solution that meets the need with the least work to run it.

**Is the data good enough?** An agent's answer is **grounded** when it rests on your data. Check five things:

| Check | Question |
|---|---|
| Accuracy | Is it true? |
| Relevance | Does it answer what users ask? |
| Timeliness | Is it still valid today? |
| Cleanliness | No doubles, gaps or old versions side by side? |
| Availability | Can the agent reach it, with the rights of the user? |

**Can other AI systems use it too?**

- Keep one trusted source for each kind of data, with an owner and agreed names. Don't make a copy for each agent.
- Keep the access rights with the data. Dataverse and SharePoint check what the signed-in user may see.
- **Copilot connectors** index data from other companies' systems in Microsoft Graph, with its rights. Then several agents can use it.
- An **MCP server** offers data and actions to many agents through one standard.

## Worked example

A wholesaler wants "an agent for returns". The architect writes down the process first:

| Step | What it needs | Choice |
|---|---|---|
| Read the customer's email | Free text, each one different | Agent |
| Check the 30-day limit | A fixed rule | Flow |
| Explain the return rules | Company texts | Agent with knowledge |
| Refund over €500 | A costly mistake | A person approves |

Then the data. The return rules are in SharePoint in three versions, from 2022, 2024 and 2026. All three are available and relevant, but two fail on timeliness, and together they fail on cleanliness. The agent could quote any of them. So the first task of the project is not the agent. The owner of the rules removes the old versions.

## How to decide

> Can you write the steps down as fixed rules? Then automate them without an agent. If not, check the data before you design the agent.

## Common trap

Starting from "we want an agent", without a process, an owner or a measure of success. The result is a demonstration that nobody uses.

## Try it

Take one process from your work. Mark each step as flow, search, agent or person. Then score its most important data source from 1 to 5 on each of the five checks.
