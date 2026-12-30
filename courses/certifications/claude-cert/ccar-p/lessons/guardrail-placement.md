Put a control where it breaks the misuse path. Then check that ordinary users can still do their work.

## What to know

- Input checks stop bad requests early, and they can block good ones.
- Tool-level controls stop harmful actions whatever the wording was.
- Output checks catch leaks before anyone sees them.
- Follow the described attack step by step, and place the control at the narrowest point.

## How to decide

> Choose the control that closes the path and affects the fewest legitimate requests.

## Common trap

Blocking a whole topic because one request in it was harmful.

## Try it

Trace a misuse path in five steps and mark the best place for one control.
