Claude chooses tools mainly by reading their descriptions. If two descriptions look alike, it will sometimes choose wrongly.

## What to know

- A good description covers purpose, input format, an example query, edge cases and when to use a different tool.
- Rename tools that overlap. `extract_web_results` is clearer than `analyze_content`.
- Split a vague tool into specific ones, each with a defined input and output.
- System prompt wording matters too. A keyword there can pull Claude towards a tool by accident.

## How to decide

> When Claude picks the wrong tool, improve the descriptions first. It is the cheapest fix and usually the root cause.

## Common trap

Jumping to a routing classifier or extra examples while the descriptions are still one line each.

## Try it

Rewrite two similar tool descriptions so that a stranger could say which to use for five sample requests.
