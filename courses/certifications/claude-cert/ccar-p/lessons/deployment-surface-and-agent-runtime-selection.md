There are two choices here: where the model is served, and what runs the agent loop.

## What to know

- Claude can be reached through Anthropic's own API and through Amazon, Google Cloud and Microsoft Foundry. Features and model dates can differ, so check the current availability tables.
- An existing cloud contract, region rule or identity system often decides the surface.
- Messages API loop: most control, most code. Agent SDK or headless Claude Code: a ready loop that you host. Managed Agents: the loop and sandbox are run for you.
- Managed Agents keeps session transcripts and isn't generally eligible for zero data retention. That can rule it out.

## How to decide

> Apply residency and retention rules first, then required features, then who will run it at night.

## Common trap

Assuming that every platform has the same features on the same day.

## Try it

Write a decision for a bank that must keep data in one region and wants no agent servers of its own.
