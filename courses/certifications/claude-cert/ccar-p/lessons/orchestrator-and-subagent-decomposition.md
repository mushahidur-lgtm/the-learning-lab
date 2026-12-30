A good split gives each subagent a complete, separate job and gives the orchestrator enough information to recover.

## What to know

- Boundaries fail when two subagents need the same changing state.
- Control flow fails when one step silently depends on another.
- Synthesis fails when results arrive without sources, or in different formats.
- For observability, use one trace ID across the orchestrator and every subagent.

## How to decide

> For each subagent, ask what it receives, what it returns and what happens if it returns nothing.

## Common trap

Splitting work that is really one chain of thought. Coordination then costs more than it saves.

## Try it

Draw a three-subagent design. Mark one failure at a boundary, one in control flow and one in synthesis.
