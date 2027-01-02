This is the widest lesson. Most questions ask which kind of agent, conversation or tool fits a need.

## What to know

**Kinds of agent**

| Kind | Starts when | Design first |
|---|---|---|
| Prompt and response | Someone asks | Good knowledge |
| Task agent | Someone gives it a job | Its tools, and a confirmation before changes |
| Autonomous | Something happens, such as a new email | Limits, a log, approval for risky steps |

**Copilot Studio**

- **Generative orchestration** reads the **descriptions** of topics, tools and knowledge, and combines them. **Classic** orchestration picks one topic by its **trigger phrases**. **CLU** (conversational language understanding) is your own Azure model for intents and entities, for special language.
- A **topic** holds a designed conversation. It can return its result as an **output**, so that the agent builds one answer. The **Fallback** topic runs when nothing fits: ask again, then hand over to a person. The handoff passes on the conversation.
- An **agent flow** runs the same way each time. Use it for payments and approvals. A **prompt action** is a saved prompt with inputs and a fixed output, such as JSON.
- New agents run on one of three **harnesses**:

| Harness | For |
|---|---|
| Standard | Short, bounded work with close control |
| Customer Conversation | Customers by voice and chat, where each sub-agent has its own way to a person |
| Microsoft Copilot | Long work with many files, where the path isn't known |

**Apps**

- In a canvas app, a formula calls a prompt with `.Predict()`. Show the result, and let a person correct it before it is saved.
- **Generative pages** turn a description into React code in a model-driven app. In the **agent feed**, people check what agents did.

**Dynamics 365**

- **Glossary** terms explain your words, such as "overdue task". **Synonyms** give a column other names.
- Choose the fields for summaries. Add knowledge, filters and tools for Copilot.
- For the Sales agent, a **custom connector** and an action in Copilot Studio bring in data from your own app.
- In Contact Center, one agent can serve all channels. Design context variables and the handoff.

**Foundry Tools:** Speech, Translator, Language, Vision, Document Intelligence for forms, Content Understanding for mixed media, Content Safety.

**Data:** clean it, remove old versions, keep the rights, and plan how changes arrive.

**Well-Architected:** check reliability, security, operational excellence, performance efficiency and experience optimization.

## Worked example

A supplier emails an invoice. The team designs:

| Part | Choice | Why |
|---|---|---|
| Start | New email | Nobody has to ask |
| Read | Document Intelligence | It is a form |
| Unclear cases | Agent | It compares and explains |
| Pay | Agent flow with approval | Must be the same each time |
| Supervise | Agent feed | People see and correct |

The agent never pays by itself. An instruction such as "ask before you pay" is not a guarantee. The flow is.

## How to decide

> Exact words or money: a topic or a flow. Free requests: generative orchestration. Nobody asks: autonomous, with limits.

## Common trap

Vague descriptions. "Helps with orders" on three tools makes the agent guess.

## Try it

Design one agent on a page: kind, start, knowledge, tools, fallback and handoff.
