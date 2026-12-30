Each built-in tool answers a different question. Choosing well saves time and context.

## What to know

- Grep searches inside files: callers of a function, an error message, an import.
- Glob finds files by name or path: `**/*.test.tsx`.
- Read opens a file, Write replaces a whole file, and Edit changes one unique piece of text.
- If Edit can't find a unique match, use Read then Write.

## How to decide

> Looking for content: Grep. Looking for file names: Glob. Changing a few lines: Edit.

## Common trap

Reading every file at the start. Grep for the entry point, then Read along the imports.

## Try it

Plan how you would trace a function that is re-exported under another name. Find the exported names first, then search each one.
