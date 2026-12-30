Running AI means watching capacity, quality and access together.

## What to know

- Quotas limit tokens per minute. Handle 429 responses with backoff, spread the load, or use provisioned throughput.
- Watch quality as well as uptime: groundedness, relevance, safety events and drift.
- For search, track failed indexing runs, out-of-date documents and queries with no results.
- Use managed identity and Entra ID roles. A key gives full access without role limits.
- Private endpoints keep traffic off the public internet.

## How to decide

> 429 errors now and then: retry with backoff. All day: change capacity or design.

## Common trap

Turning on private networking but leaving public access open.

## Try it

List the identity, role and network path for an app that calls a model and a search index.
