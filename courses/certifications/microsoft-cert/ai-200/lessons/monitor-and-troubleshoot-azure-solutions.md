**OpenTelemetry** records what an app does, in a standard way. Azure Monitor stores it in **Application Insights**. With **KQL** you ask questions about it.

## What to know

**Traces**

- A **trace** is the path of one request. Each step is a **span** with a name, a length, a status and attributes.
- The trace ID travels in the `traceparent` header. Libraries do this for HTTP calls. For a message that you build yourself, put the context into the message and take it out on the other side.
- Add attributes that help later, such as the model's name and the number of tokens. Leave out personal data.
- **Sampling** keeps only some traces, to save money. Metrics aren't sampled, so use them for alerts.

**Setting up in Python**

- New apps use the **Microsoft OpenTelemetry Distro** (`microsoft-opentelemetry`). Older ones may have the Azure Monitor OpenTelemetry Distro, which still works. Never start both.
- Start it before the app begins its work. It reads `APPLICATIONINSIGHTS_CONNECTION_STRING`.
- Give each service its own `service.name`. Otherwise they look like one on the **application map**.

**Where the data goes**

| What | Application Insights | Log Analytics |
|---|---|---|
| Requests that came in | `requests` | `AppRequests` |
| Calls to others | `dependencies` | `AppDependencies` |
| Errors | `exceptions` | `AppExceptions` |
| Log lines | `traces` | `AppTraces` |

The columns have other names too: `timestamp` in the first, `TimeGenerated` in the second. Spans are **not** in `traces`. Your own span is in `dependencies`, unless its kind is `SERVER`.

**KQL**

- A query runs from top to bottom. Filter by **time first**, then by other columns.
- `summarize` counts and groups, `bin()` cuts time into steps, `percentile()` shows the slow end, and `join` connects tables.
- `has` finds whole words and is faster than `contains`.

## Worked example

Users say that answers are sometimes slow. The average looks fine.

```kusto
requests
| where timestamp > ago(1d)
| summarize p50 = percentile(duration, 50),
            p95 = percentile(duration, 95) by name
| order by p95 desc
```

One operation, `POST /ask`, has a middle value of 2 seconds and a 95th percentile of 19. So most users are fine, and one in twenty waits very long. The next query looks at its calls:

```kusto
dependencies
| where timestamp > ago(1d)
| where operation_Name == "POST /ask"
| summarize calls = count(), p95 = percentile(duration, 95) by target
```

The model is fast. The search is slow. The team opens one slow trace and sees that the app calls the search nine times, one after the other. Running them side by side solves it.

## How to decide

> What broke? Count failures by operation. Where is the time lost? Open one slow trace. Since when? Chart it with `bin()`.

## Common trap

Looking only at the average. A few very slow requests disappear in it. Look at the 95th percentile as well.

## Try it

Write a query for the share of failed requests in each hour of the last day, by operation. Then write what you'd open next when one hour stands out.
