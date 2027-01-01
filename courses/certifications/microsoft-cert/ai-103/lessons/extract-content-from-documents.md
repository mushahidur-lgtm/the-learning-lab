Extraction turns a file into data that a program can trust. So the value alone isn't enough. You also want to know where it came from and how sure the service is.

## What to know

**Steps of a pipeline**

1. **OCR** reads the characters.
2. **Layout** finds tables, headings, boxes and the reading order.
3. **Fields** give the values a name, such as the total of an invoice.

**Which service**

| Documents | Good start |
|---|---|
| Only the text, or text with layout | The Read or Layout model in Document Intelligence |
| Common forms, such as invoices and receipts | A prebuilt model |
| Mixed layouts, values that must be worked out, or audio and video | Content Understanding |

**Analyzers in Content Understanding**

- An **analyzer** holds your schema: the fields, with a type and a clear description.
- **Extract** copies a value. **Classify** chooses from your list. **Generate** writes something new, such as a summary.
- For documents you can ask for the **source** on the page and a **confidence** score for each field.
- It can also **classify** and split a file first, and send each part to its own analyzer.
- The result comes as fields for programs, and as **Markdown** for search and for models. Markdown keeps headings and tables.

## Worked example

A lender gets one PDF for each customer. It holds an application, three pay slips and a bank statement, in any order.

1. A first analyzer **splits** the file and names each part.
2. Each part goes to the analyzer with its own schema. Pay slips have `net_pay`, `month` and `employer`.
3. For `employer` the method is **extract**, because it's on the page. For `job_type` it's **classify**, with four allowed values.
4. Every field comes with a confidence score and its place on the page.
5. Code checks what the service can't know: are the three months in a row, and does the sum fit?

The team then chooses a limit for each field. It checks 300 old files by hand. Above 0.9, `net_pay` was wrong in one of 250 cases, so such values go straight on. Everything below goes to an employee, who sees the page with the value marked.

The same files also feed an assistant for the staff. For that, the lender uses the Markdown output and not the fields, and puts it into the search index.

## How to decide

> Common form: a prebuilt model. Mixed or unusual content: an analyzer with your schema. Money or rights depend on it: confidence, rules in code and a person.

## Common trap

Using one confidence limit from a blog post for everything. A score of 0.8 can be fine for a street name and far too low for an amount. Set each limit with your own checked files.

## Try it

Take a letter from a company. List six fields, and say for each: extract, classify or generate. Then name the two that a person should check when the score is low.
