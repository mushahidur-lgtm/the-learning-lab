You can only debug what you recorded. But prompts contain private data, so you can't record everything.

## What to know

- **One trace for each request,** with a span for each model call, tool call and subagent. Connect it to the trace of your own application, so that one id leads through everything.
- **Record the facts that explain failures:** model, prompt version, stop reason, tokens, cache reads and writes, duration, retries, and the request id from each response. Support will ask for that id.
- **Log events with fields,** such as `tool=refund status=denied`. Sentences are hard to count.
- **Make answers traceable.** Save which passages were retrieved and cited, by id. Then you can explain an answer without storing it.
- **Content is a separate decision.** Claude Code's telemetry leaves prompts and tool content out until you turn them on. Make it short-lived and redacted.
- **Zero data retention has edges.** It covers only some features of the API. Batches, Managed Agents hosted by Anthropic and the MCP connector are examples of what it leaves out. It never covers your own logs.
- **Check that data arrives.** The Agent SDK keeps running when its export fails, and by default says nothing.

## Worked example

A clinic's assistant has a contract with zero data retention. An audit finds full patient questions in the clinic's own logging tool, kept for a year.

Anthropic kept nothing. The team's own code had written each prompt into the trace. The team changes the span:

```text
span:        model_call
request_id:  (from the response)
model, prompt_version, stop_reason
input, output, cache_read, cache_write
passages:    [doc-118#4, doc-92#1]
prompt:      (off)
```

With these fields, most problems can be explained. For the rest, a doctor can turn on content for one test patient, for one hour, with the reason logged.

Another surprise follows. The cost report is too low. The code reads the SDK's `usage` field, which counts only the main agent. The figures for each model include subagents. Even those are an estimate, so invoices are checked against the billing data.

## How to decide

> For each field, ask two things. Would it help to explain a failure? May we keep it, and for how long?

## Common trap

Trusting a promise about the API, while your own logs, backups and error reports store each prompt.

## Try it

Design the span for one tool call. List its fields, and mark those that need redaction.
