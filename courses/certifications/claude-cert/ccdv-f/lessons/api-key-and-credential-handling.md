An API key is a password that spends money. Keep it on a server, limit what it can do, watch its use, and be ready to replace it at any moment.

## What to know

- **Never in a client.** Anything in browser or mobile code can be read by its users. Your app calls your server, and the server calls Claude.
- The server must also check who is asking and limit how much each user can send. Otherwise it is an open door with your key behind it.
- **Workspaces** separate projects and environments. Use different keys for development, staging and production, each limited to its own workspace, with its own spending limit.
- **Developer API keys** call models. **Admin API keys** manage members, workspaces and keys, and can't call Claude. Give those to very few people.
- Set an **expiry** when you create a key. It can't be changed later.
- Keep keys in a secrets manager or in environment variables. Never in code, in a prompt, in a log or in a shared document.
- **Rotate** without a gap: create the new key, switch over, check that the old one is no longer used, and delete it.
- **Workload identity federation** replaces stored keys. Your cloud proves who the workload is, and gets a token that soon expires. A forgotten `ANTHROPIC_API_KEY` takes priority over it, so remove the old variable.

## Worked example

A developer commits a key to a public repository, notices it after five minutes, and deletes the line.

The key is still in the history, and programs search for such keys all the time. The right order is: disable or delete the key in the Console, create a new one and switch to it, look at the usage since the leak, then clean the history. Last, find out how it happened, and add a check that stops secrets before they are committed.

## How to decide

> For each key, ask who has it, what it can do, and how fast you could revoke it. If one answer worries you, make the key smaller.

## Common trap

Deleting a leaked key from the code and not revoking it. The code is clean, and the key still works.

## Try it

Write a one-page leak plan for your own project: who acts, where the key is revoked, what breaks when it stops, and how you check what it was used for.
