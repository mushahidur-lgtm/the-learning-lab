After the launch, numbers show where an agent fails, and conversations show why. Then you change one thing and measure again.

## What to know

**Tools**

| Tool | Shows |
|---|---|
| **Monitor** page in Copilot Studio | Results, satisfaction, use of tools and knowledge, savings |
| **Transcripts** | What was really said. They need an extra security role |
| **Application Insights** | Each event, error and delay, with your own queries |
| Foundry **tracing** | Each step of a Foundry agent: model calls, tools, tokens, time |
| **Agent 365** | All agents of the company, with owners and risks |

**What the results mean**

- A session is **engaged** when the agent really starts to work on a request. Then it ends as **resolved**, **escalated** or **abandoned**.
- Resolved can be **confirmed** by the user, or only **implied** because nobody said anything. Look at both parts.
- An escalation can be **intended**, for example a payment above a limit. Only the unintended ones are a fault.
- Autonomous agents have no conversation. Look at **run outcomes**, triggers, and whether the tools worked.

**Backlog and feedback**

- Collect unanswered questions, thumbs down with comments, and failed sessions in one list.
- Sort the list by how often something happens and how much it costs. Give each item an owner.

**AI that helps to analyse**

- **Themes** group similar questions. The **summary** names the main points. **Custom metrics** judge sessions by a rule that you describe. Check samples by hand before you trust them.

**From signal to change**

| Signal | Look at first |
|---|---|
| Wrong facts | Knowledge: old, missing or unclear texts |
| Wrong tool or topic | Names and descriptions |
| Right tool, but it fails | The tool: connection, rights, limits |
| Slow | Telemetry: which step takes the time? |
| Costly | Number of model calls and tools, size of the model |
| Good answers, wrong form | Instructions |

Change the model last, because it changes everything at once. Run the same test set before and after each change.

## Worked example

An IT help agent: 62% resolved, 30% escalated, 8% abandoned. The manager wants a stronger model.

The team looks closer. Of 300 escalations, 210 belong to one theme, "VPN". The transcripts show that the agent calls the tool *Network status* instead of *Reset VPN*. Both have the description "Helps with network problems".

They write two exact descriptions and change nothing else. The test set for VPN goes from 41% to 93%, and the other tests stay the same. Two weeks later, escalations are at 14%. A stronger model would have cost more, and would still have had to guess.

## How to decide

> The numbers say where, the transcripts say why. Change one thing, and measure it with the same tests.

## Common trap

Reporting the number of sessions as a success. Many sessions can also mean that people ask again and again.

## Try it

Choose five measures for one agent. For each, write the value at which you act, who acts, and what they look at first.
