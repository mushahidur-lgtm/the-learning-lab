A tool error is information for the agent. "Operation failed" tells it nothing about what to do next.

## What to know

- MCP tools signal failure to the agent with the `isError` flag.
- Separate four kinds: transient (timeout), validation (bad input), business (policy says no) and permission.
- Return the category, whether a retry could work and a readable explanation.
- An empty result is not an error. "No orders found" is a successful search.

## How to decide

> Ask what the agent should do next: retry, fix the input, explain the policy or escalate. The error must make that clear.

## Common trap

Returning an empty list when the database timed out. The agent will tell the customer that nothing exists.

## Try it

Write three error responses for one tool: a timeout, a bad ID and a policy refusal. Mark which can be retried.
