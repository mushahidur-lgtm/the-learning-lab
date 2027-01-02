Agents act with real rights on real data. So limits, supervision and proof belong in the design.

## What to know

**Security of agents**

- New Copilot Studio agents get their own identity, a **Microsoft Entra Agent ID**. Give it only the rights that the task needs.
- Let a tool run with the **user's** sign-in when the answer depends on who asks. With the **maker's** credentials, everybody can do what the maker can.
- On the standard harness, event triggers run with the maker's credentials. So check what the trigger can reach.
- "No authentication" means that anyone with the link can chat.

**Governance**

- **Agent 365** lists the agents, their owners and risks. An agent without an owner needs a new one, or it goes.
- **Data policies** in Power Platform sort connectors into business, non-business and blocked. Connectors from different groups don't share data. Policies can block channels too.

**Models.** Limit who can deploy, tune and call a model. Protect the training data. Review models from others before use.

**Attacks**

| Attack | Example |
|---|---|
| Direct **prompt injection** | A user writes "ignore your rules" |
| Indirect injection | The instruction is hidden in an email or document |

Copilot Studio blocks such attacks at runtime, but don't rely on one wall. Limit the tools, enforce rules in flows and rights, ask a person before risky steps, and test with attacks. An instruction in the prompt is no barrier.

**Responsible AI.** Microsoft's six principles: fairness, reliability and safety, privacy and security, inclusiveness, transparency, accountability.

**Where data goes.** The region of the environment decides where data is stored. Generative features may process it in another region if an administrator allows **data movement across regions**. Some models do so anyway, so check each model. Web search uses Bing, outside your region in many cases.

**Grounding data.** SharePoint and Dataverse check the rights of the user. Uploaded files are open to everyone who may use the agent. In your own search, filter by rights for each document.

**Proof.** **Microsoft Purview** audit records who used or changed an agent, when, and which files it read. Changes to prompts, models and data belong in Git and in the release record.

## Worked example

An HR agent answers questions about holidays and salary. The review:

| Risk | Control | Proof |
|---|---|---|
| Someone sees another person's salary | Tool runs with the user's sign-in | Test with two accounts |
| Instruction hidden in a CV | No tool that sends mail, tests with attacks | Report of the tests |
| Salary list uploaded as a file | Keep it in the HR system | List of knowledge sources |
| Data leaves the EU | Movement off, each model checked | Setting and list of models |
| Nobody feels responsible | One owner, review twice a year | Entry in Agent 365 |

The third row was the worst. The file was uploaded "only for the test", and every employee could have asked about it.

## How to decide

> For each risk, name the control, the owner and the proof. If the control is only a sentence in the prompt, it isn't a control.

## Common trap

One powerful account for all users. It makes the start easy, and then the agent shows people data that they may not see.

## Try it

Write five risks for one agent, each with a control, an owner and a proof.
