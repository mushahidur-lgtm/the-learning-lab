Observability in Foundry joins tracing, monitoring and evaluation, using OpenTelemetry and Application Insights.

## What to know

- Traces show each model call, tool call and retrieval step, with inputs, times and tokens.
- Track response time, throughput, errors and time to first token.
- Track tokens by feature, user group and model, to explain the bill.
- Continuous evaluation scores a sample of live traffic, so you see falling quality.
- Set alerts for error rate, cost and quality.
- Decide whether to record content. Prompts may hold personal data.

## How to decide

> Slow: find the longest span. Costly: find the most tokens. Wrong: read the retrieved context.

## Common trap

Turning on full content logging in production without asking about privacy.

## Try it

Design a dashboard of six charts for a live agent.
