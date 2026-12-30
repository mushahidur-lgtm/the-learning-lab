An API key is a password that spends money. Keep it on a server, limit it and be ready to replace it.

## What to know

- Never put a key in browser or mobile code. Call your own server, which calls the API.
- Use separate workspaces and keys for development, staging and production.
- Standard keys call models. Admin keys manage the organisation, so give them to very few people.
- Keep keys in a secrets manager, rotate them and watch usage.
- Workload identity federation swaps long-lived keys for tokens that expire in minutes.

## How to decide

> For each key, ask who has it, what it can do and how fast you could revoke it.

## Common trap

Deleting a leaked key from the code but not revoking it. It is still in the history.

## Try it

Write a leak plan: revoke, replace, check usage, find the cause.
