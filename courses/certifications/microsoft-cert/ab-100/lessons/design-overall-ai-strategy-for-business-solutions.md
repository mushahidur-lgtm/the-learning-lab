A strategy says which problems come first, which platform fits each one, and who sets the rules.

## What to know

**Adoption.** The **Cloud Adoption Framework** has three phases for agents: organizational readiness, architecture and governance, and operational standards. Start with business problems, not with products.

**Which platform?**

| Need | Choose |
|---|---|
| Help with everyday work | Microsoft Copilot |
| A common job in sales, service or finance | A **prebuilt agent** |
| Copilot with your instructions, knowledge and actions | Extend it with a **declarative agent** |
| Your own process, with little code | **Copilot Studio** |
| Your own code, models and hosting | **Microsoft Foundry** |
| A ready skill such as speech or reading forms | **Foundry Tools** |

- A **custom agent** makes sense when users are outside Microsoft 365, when it must start by itself, or when you need your own model.
- Write down the rules for each platform: who may build, which data and connectors, where data is processed, and that previews stay out of production.

**Knowledge.** In Copilot Studio, use generated answers from knowledge sources for wide questions. Use a fixed topic when the words must be exact.

**Several agents.** Start with one. Split when different teams own the parts, when security borders differ, or when the agent chooses badly between its tools. Microsoft names 30 to 40 choices as a rough limit. Each split adds delay and testing. A **child agent** belongs to one parent. A **connected agent** keeps its own team, settings and releases. Agents work **in sequence**, **at the same time**, or by **handoff** to the right specialist. **A2A** is the open standard between agents of different makers.

**Models.** Try a better prompt first, then better search. Create a **custom model** only when tests show a gap and you have good examples. A tuned **small language model** fits a narrow task with very many calls, where speed and price count.

**Prompts.** A good prompt is clear, specific, and gives context and the form of the answer. A **prompt library** needs an owner, a version, an example and a review date for each prompt.

**AI Center of Excellence.** It needs a sponsor in the management, a leader, and business and technical people. It sets standards, chooses projects and shares parts. Begin with central control, and move to advice as teams learn. If you have a cloud team like this, add AI to it.

**Several Dynamics 365 apps.** Agree on one owner for each record, one identity, and how work passes from app to app.

## Worked example

A machine builder brings four requests:

| Request | Choice | Reason |
|---|---|---|
| Summaries of meetings | Microsoft Copilot | It exists already |
| Research on new leads | Sales Qualification Agent | Prebuilt |
| Questions about the travel rules in Teams | Declarative agent | Only instructions and knowledge are missing |
| Read warranty claims and check photos with their own model | Foundry | Needs its own model and code |

Three of four need no development. The fourth gets the budget.

## How to decide

> Use, extend, then build. Go one step further only when you can name the need that the step before doesn't meet.

## Common trap

Choosing Foundry because it can do the most. It also brings the most to run.

## Try it

Place three requests from your company in the first table. Write one reason for each.
