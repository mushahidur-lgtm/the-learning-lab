Multi-agent systems help when work can be separated. In production, their weak points are the messages between agents.

## What to know

- Supervisor and workers: central control and easier tracing. The supervisor can become a bottleneck.
- Parallel dispatch: faster for independent parts, but it uses more tokens and rate limit at once.
- Agree on the message format: task, limits, expected output, status and sources.
- Isolate context, so one worker's noise or injected text doesn't reach the others.
- Put human approval on the supervisor's path, before irreversible actions.

## How to decide

> Would one agent with good tools do? Add agents only for separate contexts, parallel speed or different permissions.

## Common trap

Passing whole transcripts between agents. Pass conclusions and evidence.

## Try it

Write the message contract between a supervisor and one worker, including the failure case.
