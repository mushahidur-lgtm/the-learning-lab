Azure Content Understanding turns documents, images, audio and video into structured data. An analyzer defines what to extract.

## What to know

- Start from a prebuilt analyzer if one fits, such as invoices.
- Or define your own schema: field names, types and descriptions.
- It can return fields for a database, or Markdown for a search index or an agent.
- For audio and video, it can return transcripts, summaries and segments.
- Results can include confidence scores, so low scores can go to a person.

## How to decide

> Need named fields from many files: an analyzer. A single question about one file: a multimodal model may be enough.

## Common trap

Vague field descriptions. "Date" is unclear when a form has three dates.

## Try it

Design a schema with five fields for a receipt, with one clear sentence about each.
