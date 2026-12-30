OpenTelemetry collects traces, metrics and logs in a standard way. KQL lets you question them in Azure Monitor.

## What to know

- A trace follows one request. Each step is a span with a duration, status and attributes.
- Pass the trace context through HTTP calls and messages, or the trace breaks into pieces.
- The Azure Monitor OpenTelemetry Distro sends data to Application Insights.
- Add your own attributes, such as model name and tokens, but no personal data.
- KQL reads from top to bottom: `requests | where success == false | summarize count() by name, bin(timestamp, 5m)`.
- Learn `where`, `project`, `extend`, `summarize`, `join` and `render`.

## How to decide

> What broke? Look at failures by operation. Why? Open one trace. Since when? Chart it over time.

## Common trap

Filtering late in the query. Put the time filter first, because it is faster and cheaper.

## Try it

Write a query for the slowest 5% of requests in the last day, by operation.
