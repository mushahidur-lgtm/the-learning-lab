Authentication proves who is calling. Authorisation decides what they may do. Agents often blur the two.

## What to know

- Look for exposed credentials: in prompts, logs, code, tool results or the browser.
- Look for escalation: an agent with a powerful service account acting for a user with fewer rights.
- Pass the user's identity through, and check rights at the resource.
- Prefer short-lived tokens and workload identity to long-lived keys.

## How to decide

> For each call, ask whose rights are being used. They should be the user's, or narrower.

## Common trap

Checking permissions in the prompt. The model isn't an access control system.

## Try it

Follow a "show my invoices" request and write down whose identity is used at each hop.
