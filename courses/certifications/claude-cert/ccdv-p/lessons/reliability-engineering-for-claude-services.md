Different failures look alike in a dashboard. Tell them apart before you choose a response.

## What to know

- Rate limit (429): slow down, queue, use `retry-after`.
- Overload (529) and server errors: back off with jitter, then fall back.
- Refusal: a successful response with `stop_reason` `refusal`. Read the details and use a fallback path.
- Context limit: `model_context_window_exceeded` means the answer was cut off because the window is full. Treat it as incomplete and shorten the input. The same request would stop again.
- Circuit breakers stop repeated calls to something that is failing.
- Fallback models and platforms may lack a feature you rely on. Test them regularly.

## How to decide

> Same request, later: retry. Different request: fix it. Different route: fall back.

## Common trap

Counting refusals as errors, or retrying them as if they were outages.

## Try it

Draw the decision path from response to action for five kinds of failure.
