Several agents help when the work can be separated. In production, the weak points are the handovers between them.

## What to know

| Pattern | Gives you | Costs you |
|---|---|---|
| One agent, good tools | Simple to trace and test | One context for everything |
| Supervisor and workers | Central control, one place for approval | The supervisor can become a bottleneck |
| Parallel workers | Speed for independent parts | More tokens and more rate limit at once |
| A program that runs the agents | Repeatable order, results stay out of any agent's context | Less freedom to adapt |

- **Isolation has limits.** A worker has its own context. On Claude Managed Agents, all agents of a session still share the sandbox, the files and the stored credentials. A separate context isn't a separate permission.
- **Agree on the message.** State the task, the limits, the expected output and the sources. Ask for a status, so that "nothing found" and "couldn't look" are different answers.
- **Keep approval at the top.** A person should approve at the step before the irreversible action, with the evidence in view.
- **Cap the total.** One budget for the whole run stops a delegation loop that no single agent notices.

## Worked example

An insurer uses a supervisor with three workers: policy, history and damage photos. A customer with four earlier claims is told that there were none.

The trace shows that the history worker's search timed out. It answered in plain text: "I found no earlier claims." The supervisor had no reason to doubt it.

The team changes the contract, not the prompt of the supervisor:

```text
status:   complete | partial | failed
findings: [claim, source, date]
not_done: what could not be checked, and why
```

Now the worker returns `failed` with "search timed out". The supervisor tries once more, then sends the case to a person with a note about what is missing. Photos and policy continue, because they don't depend on history.

The same team wanted to add a fourth worker to "double-check everything". It would have checked the same wrong sentence. The contract was the better fix.

## How to decide

> Would one agent with good tools do? Add agents only for a separate context, parallel speed or a different specialist. If the order is always the same, let a program run them.

## Common trap

Passing whole transcripts between agents. It fills the next context and carries along any injected text. Pass conclusions, evidence and status.

## Try it

Write the message contract between a supervisor and one worker. Include the case where the worker fails halfway.
