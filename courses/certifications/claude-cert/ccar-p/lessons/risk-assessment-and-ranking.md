List the ways a deployment can go wrong, then rank them by likelihood and impact.

## What to know

- Attack surface: injection, data leaks, misuse of tools.
- Failure modes: wrong answers, loops, partial actions.
- Exhaustion: token budgets, quotas, one customer using everyone's share.
- Dependencies: model retirement, third-party servers, packages.
- Consider existing controls. What matters is the risk that remains.

## How to decide

> Exposure = likelihood × impact, after current controls. Deal with the highest first.

## Common trap

Ranking by how frightening a risk sounds. A likely quota problem can matter more than a rare attack.

## Try it

Score six risks for one system and name an owner for the top two.
