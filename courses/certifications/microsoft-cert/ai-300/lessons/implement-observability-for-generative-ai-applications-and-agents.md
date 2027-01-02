An app can be up, fast and **wrong**. So watch three things in Foundry: how it runs, what it costs, and how good the answers are.

## What to know

**Set it up**

- Connect an **Application Insights** resource to the Foundry project. Agents in the project are then traced without new code.
- Foundry uses **OpenTelemetry**. Agents that run elsewhere can send their traces to the same place.
- To read traces, people need the role **Log Analytics Reader**.

**Traces**

- A **trace** is one request. Its **spans** are the steps: model call, search, tool. Each has a start, an end and details such as tokens.
- Traces can hold what users wrote. Remove personal data **before** it is saved, and limit who can read it.

**Speed**

Time for the whole answer = time to the first token + time per token × number of tokens.

- For an app that streams, watch **time to first token**. For one that doesn't, watch the time to the last byte.
- Always look at the **number of tokens** beside the time. Longer answers take longer. That is not a fault.
- Error **429** means too much traffic for the deployment.

**Cost**

- Cost follows tokens. Long instructions, long history and long answers are the usual reasons.
- **Prompt caching** makes a long, repeated beginning cheaper and faster. Put what never changes first.
- A **budget** in Cost Management only sends a message. To **stop** the use, set a token limit at the AI gateway.

**Quality**

- **Continuous evaluation** scores a sample of the real answers.
- **Scheduled evaluation** runs the same test questions again and again. It shows if the system has changed.
- Set alerts for quality as well, not only for errors.

## Worked example

On Tuesday, users say the travel assistant is slow. There are no errors. The team looks at two charts together:

| | Monday | Tuesday |
|---|---|---|
| Time to first token | 0.6 s | 0.6 s |
| Tokens per answer | 180 | 720 |
| Time for the whole answer | 3 s | 10 s |

The model is as fast as before, but it writes four times as much. In the trace, the span of the model call shows the prompt version: a new one since Monday evening. Nobody needs more capacity. The team goes back to the old version, and adds a check for answer length to the release.

One more thing comes up. The traces contain passport numbers. From now on the app removes them before it sends anything.

## How to decide

> Slow: compare time **and** tokens, then find the longest span. Expensive: find the step with the most tokens. Wrong: read the texts that the search found.

## Common trap

Watching only errors and speed. A confident wrong answer is fast and returns the code 200.

## Try it

Plan a dashboard with six charts for a live agent: two for speed, two for cost and two for quality.
