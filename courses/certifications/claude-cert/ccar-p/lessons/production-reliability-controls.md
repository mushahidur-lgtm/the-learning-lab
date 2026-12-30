Match the control to the failure pattern, and make sure that recovery doesn't repeat an action.

## What to know

- 429 errors: queue requests, respect `retry-after` and smooth out bursts.
- Overload or timeouts: back off with jitter, limit retries, then fall back.
- Side effects such as payments: use an idempotency key, so a repeat has no second effect.
- Constant failure: a circuit breaker stops the calls for a while.
- A fallback model or platform needs its own tests.

## How to decide

> Before you add a retry, ask what happens if the first attempt actually worked.

## Common trap

Retrying a timed-out payment with no idempotency key.

## Try it

Add the right controls to an agent that sends invoices, and name the failure each one handles.
