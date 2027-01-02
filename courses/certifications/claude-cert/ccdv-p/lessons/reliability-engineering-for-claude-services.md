Different failures look alike on a dashboard. Tell them apart before you choose a response.

## What to know

| You see | It means | Do this |
|---|---|---|
| 429 with `retry-after` | Too fast | Wait that long, then retry |
| 429 that names a spend limit | The tier's spending is used up | Don't retry. Raise the limit |
| 429 after a sudden jump | Traffic grew too fast | Ramp up slowly |
| 529 or 500 | Overload or server error | Back off with jitter, then fall back |
| `max_tokens` | The answer was cut off | Continue it, or allow more output |
| `model_context_window_exceeded` | The window is full | Treat as incomplete, shorten the input |
| `refusal` | The model declined | Use the refusal path, not a retry |

- **The last three arrive with status 200.** Code that only catches errors will miss them. Count refusals separately. The same model usually refuses again, so send the user to a person, or try another model that you have tested for this. So can an error inside a stream, after it has started.
- **Count retries once.** The official SDKs already retry twice. A retry in your code and one in your queue multiply.
- **Circuit breaker:** after repeated failures it stops the calls, waits, then lets a few through to test.
- **Degrade on purpose.** A shorter answer, a cached one or "we'll email you" is better than a spinning wheel.
- **Fallbacks differ.** Another model or cloud platform can lack a feature, have other limits or its own model dates. Test the fallback with real traffic every week.

## Worked example

A travel service falls back to a second cloud platform when the first one is overloaded. During a real outage, all fallback calls fail with an error 400.

The requests use automatic prompt caching, a single field at the top of the request. The second platform doesn't accept that field and wants explicit markers. Nobody had noticed, because the fallback was last tested in spring.

The team makes three changes:

- One adapter for each platform builds the request that the platform supports.
- One percent of normal traffic always uses the fallback, so it can't rot.
- The circuit breaker opens after repeated failures, so users don't wait for three timeouts first.

They also check the fallback's rate limit. It was a tenth of the normal traffic. Now less urgent work pauses while the fallback is active.

## How to decide

> Same request, later: retry. Different request: fix it. Different route: fall back. Nothing will help: tell the user and stop.

## Common trap

One retry rule for everything. It repeats requests that can never succeed, and adds load when the service is already struggling.

## Try it

Draw the path from response to action for five kinds of failure in your own system.
