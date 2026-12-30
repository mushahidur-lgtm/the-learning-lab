Extraction joins three steps: read the text, understand the layout and find the fields.

## What to know

- OCR reads characters. Layout finds tables, headings and reading order. Field extraction finds named values.
- Content Understanding analyzers can return structured fields, or Markdown that keeps headings and tables.
- Fields go to systems and databases. Markdown suits RAG and agents.
- Use confidence and source position to decide what a person should check.
- Classify mixed files first, then send each to the right analyzer.

## How to decide

> Who reads the output? A database needs fields. A model needs clean Markdown.

## Common trap

Sending raw OCR text from a table to a model. The rows and columns are lost.

## Try it

Choose the output format for: a claims system, a policy search and an audit report.
