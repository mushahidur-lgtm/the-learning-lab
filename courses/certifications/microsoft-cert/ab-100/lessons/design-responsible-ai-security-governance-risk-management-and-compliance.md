Agents act with real permissions on real data. Design limits, oversight and evidence from the start.

## What to know

- Security: give agents an identity in Entra ID, the fewest rights possible, and user sign-in where answers depend on the person.
- Governance: keep a list of agents and owners, use data policies to control connectors, and review regularly.
- Model security: control who can deploy, tune and call models, and protect training data.
- Prompt manipulation: filter input, treat documents as untrusted, limit tools, and test with attacks.
- Responsible AI: check fairness, reliability and safety, privacy and security, inclusiveness, transparency and accountability.
- Residency: check where data is stored and processed, including any movement between regions.
- Grounding data keeps its own permissions. An agent must not show users what they couldn't open.
- Audit: record changes to models, prompts, data and access. Microsoft Purview helps with labels and audit.

## How to decide

> For each risk, name the control, the owner and the evidence.

## Common trap

Giving an agent one powerful account for everyone. Users then see data that isn't theirs.

## Try it

Write a risk table for one agent: five risks, each with a control and an owner.
