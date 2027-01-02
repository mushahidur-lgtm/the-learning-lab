An agent that works while nobody watches needs a clear end, small permissions and a way to call for help.

## What to know

- **A goal needs proof.** With `/goal` in Claude Code, a second, small model decides after each turn if the goal is met. It reads only the conversation and runs nothing. So ask for visible proof, such as "the test command was run and shows 0 failures".
- **Add a limit:** "or stop after 20 turns". Without it, an impossible goal is expensive.
- **Choose the schedule by where it must run.** `/loop` lives in an open session. A task in the desktop app needs your computer, and can use local files. A cloud task runs without your computer, on a fresh copy of the repository.
- **Events:** a failed build, an alert or a new issue can start an agent. Let it collect facts and prepare a draft first.
- **Text in an event is untrusted.** Anyone who can open an issue can write to your agent.
- **Remove what it doesn't need.** Cloud tasks include all your connectors by default.
- **Save progress** after each item, so that the next run continues.
- **Report only what matters,** and say clearly if nothing was done.

## Worked example

Every night, an agent updates packages in 30 services. The first version has the goal "all services are up to date". One morning it has used the budget of a week. A package had no compatible version, so the goal could never be met.

The new version:

```text
Goal: for each service, either a pull request is open
      and its test output is shown, or the reason is listed.
Limits: 3 attempts for each service, stop after 40 turns.
Not allowed: merging, changing tests, turning off checks.
Progress: one line for each service in progress.md
Call: if more than 5 services fail, stop and notify.
```

"Or the reason is listed" makes the goal reachable. "Not allowed: changing tests" closes a tempting shortcut. After a crash, the run reads `progress.md` and continues with service 18.

At night nobody is called. In the morning there is one message: 26 open, 3 with reasons, 1 that needs a decision.

## How to decide

> What is the worst thing that this agent could do at 3:00, and who would notice? Reduce the first before you turn it on.

## Common trap

"Keep going until it is fixed." Without proof and a limit, an agent may loop, or change the test instead of the code.

## Try it

Write a goal for one nightly task: proof, limits, what is forbidden, and when to call you.
