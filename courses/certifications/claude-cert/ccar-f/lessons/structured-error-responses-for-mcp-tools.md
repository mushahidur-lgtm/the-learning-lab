A tool error is information for the agent. "Operation failed" says nothing about what to do next.

## What to know

MCP tools report a failure in their result, with the flag **`isError`** set to true. The text goes to Claude, so write it for Claude.

Separate four kinds of error:

| Kind | Example | Try again? | Next step |
|---|---|---|---|
| Transient | Timeout, service is down | Yes | Wait, then try the same call |
| Validation | Wrong date format | Only with new input | Correct the input |
| Business rule | Return after the deadline | No | Explain the rule |
| Permission | No access to this account | No | Ask for access, or escalate |

- Add fields of your own, such as `errorCategory`, `isRetryable` and a readable explanation. MCP defines only `isError`. The other names are your choice.
- For a business rule, say `isRetryable: false` and give a sentence that the agent can pass on to the customer.
- **An empty result is not an error.** "No orders found" is a successful search. "I couldn't search" is a failure.
- A subagent should deal with a short failure itself. It passes on only what it can't solve, with what it tried and what it has so far.

## Worked example

A hotel's agent calls `cancel_booking`. Three answers:

```json
{ "isError": true, "errorCategory": "transient",
  "isRetryable": true,
  "message": "Booking system did not answer in 10 seconds." }

{ "isError": true, "errorCategory": "business",
  "isRetryable": false,
  "message": "Too late to cancel. Changing the date is free." }

{ "isError": false, "bookings": [],
  "message": "No bookings found for this email." }
```

After the first one, the agent tries again. After the second, it explains and offers the change of date. After the third, it asks if the guest used another email address.

With "Operation failed" for all three, the agent would try each of them again and then apologise.

## How to decide

> Ask what the agent should do next: try again, correct the input, explain the rule or escalate. The error must make that clear.

## Common trap

Returning an empty list when the database timed out. The agent then tells the customer that no order exists.

## Try it

Write three answers for one tool: a timeout, a wrong ID and a refusal by policy. Mark which one can be tried again.
