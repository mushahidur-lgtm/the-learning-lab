A tool with a JSON schema makes Claude return data in a fixed shape. It removes errors of form, not wrong facts.

## What to know

- You define a tool such as `save_invoice`, and its input schema is the form that you want. You never have to run it. You read the data from Claude's `tool_use` block.
- **`tool_choice`:** with `auto`, Claude may answer in text. With `any`, it must call one of the tools, which suits documents of an unknown type. A named tool must be called, which suits a first step such as `extract_metadata`.
- **If the source may lack a value, allow `null`.** A field that must have text invites an invented one.
- **Categories:** add `unclear` for doubtful cases, and `other` with a field for details.
- **Write rules for the format** in the prompt too: "Dates as YYYY-MM-DD, amounts without the currency sign." A schema says that a field is text. It doesn't say how to change "3rd of May".

The exam guide calls this the most reliable way to get structured data. The API now also has **strict tools** (`strict: true`) and **structured outputs**, which follow a schema directly. Several of the newest models reject a forced `tool_choice`, so use one of these there.

## Worked example

A company receives receipts. The first schema has `date`, `total` and `tax_number`, all required, as text and numbers. A third of the receipts has no tax number, but the data always shows one.

```json
{
  "type": "object",
  "properties": {
    "date": { "type": ["string", "null"] },
    "total": { "type": ["number", "null"] },
    "tax_number": { "type": ["string", "null"] },
    "category": { "enum": ["travel", "meal", "office",
                           "other", "unclear"] },
    "category_detail": { "type": ["string", "null"] }
  },
  "required": ["date", "total", "tax_number", "category",
               "category_detail"]
}
```

Every field must be there, but it may be `null`. Claude can now say "not on the receipt". A parking ticket becomes `other`, with the detail "parking".

One receipt still has a mistake: the items add up to 41.50, and the total says 45.10. The JSON is perfect and the content is wrong. A schema can't see that. A check in code can.

## How to decide

> Ask what Claude should return when the answer isn't there. Your schema must allow that.

## Common trap

Trusting valid JSON. Values can be in the wrong field, and sums can be wrong.

## Try it

Design a schema for an invoice in which any value could be missing.
