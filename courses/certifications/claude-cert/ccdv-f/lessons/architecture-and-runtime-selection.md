Two choices come before any code. The first is who decides the next step: your code, in a **workflow**, or Claude, in an **agent**. The second is where the loop runs: on your own servers, or in a runtime that Anthropic hosts. Start with the simplest design that meets the need, and add freedom only when the task demands it.

## What to know

- A workflow sends Claude through steps that you wrote. It is easier to predict, test and audit.
- An agent picks its own steps and tools from what it sees. It suits work whose path you can't know in advance. It costs more, takes longer, and small errors can add up.
- Common workflow patterns:
  - **Prompt chaining:** fixed steps, with a check between them.
  - **Routing:** sort the input, then send it to a specialised prompt or a cheaper model.
  - **Parallelisation:** split independent parts, or run the same task several times and compare.
  - **Orchestrator and workers:** a lead model decides the subtasks while it runs.
  - **Evaluator and optimiser:** one call writes, another judges, until a clear standard is met.
- Give work to a subagent when it is separate, or when it would flood the main context. Each one should return a short result.
- **Self-hosted:** with the Claude Agent SDK or your own loop, you control the process, network and data. You also run, scale and isolate it.
- **Claude Managed Agents** (in beta) hosts the loop and keeps the session. Its sandbox can run at Anthropic or on your side. It suits long, asynchronous work.

## Worked example

An insurer wants Claude to handle claims. Every claim needs the same four checks, in the same order, and an auditor must be able to repeat each decision. That is a workflow: four calls, with a check in code after each.

The same insurer wants help with suspected fraud. Each case leads somewhere different: a repair shop, an old claim, a photo. Nobody can write the steps down. That is an agent, with read-only tools, a limit on turns, and a person who decides.

## How to decide

> Can you draw the flowchart? Build a workflow. If the path depends on what turns up, build an agent, and limit what it can do.

## Common trap

Choosing an agent because it sounds more capable. If the steps are known, the agent adds cost, delay and harder testing, and gains nothing.

## Try it

Take one process from your work. Argue for a workflow, then for an agent. Write down the one requirement that decided it, and say where you would run it.
