A function runs when a trigger fires. Bindings connect it to other services with little code.

## What to know

- Each function has exactly one trigger, such as HTTP, timer, queue or change feed.
- Input and output bindings read and write data for you.
- For HTTP functions, the authorisation levels are anonymous, function and admin.
- Flex Consumption is the serverless plan for new apps. The older Consumption plan is legacy. Premium keeps instances warm.
- Settings are in app settings, and in `local.settings.json` on your machine. Don't commit that file.
- Use identity-based connections where possible.
- Long processes with several steps suit Durable Functions.

## How to decide

> Short, event-driven work: Functions. Long-running or special containers: Container Apps.

## Common trap

Starting a long AI job inside an HTTP function. Put it on a queue and return a status address.

## Try it

Write the trigger and bindings for a function that reads a queue and saves to Cosmos DB.
