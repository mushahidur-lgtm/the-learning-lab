Azure Content Understanding turns documents, images, audio and video into data that a program can use. You don't write a prompt for each file. You choose or build an **analyzer**, and it returns the same kind of result every time.

## What to know

- A **prebuilt analyzer** is ready to use. `prebuilt-invoice` returns the fields of an invoice. `prebuilt-imageSearch`, `prebuilt-audioSearch` and `prebuilt-videoSearch` describe or transcribe other media.
- A **custom analyzer** starts from a base for documents, images, audio or video. You add a **field schema**: each field's name, type and description.
- A field gets its value in one of three ways. **Extract** copies what is written. **Classify** picks from your list. **Generate** writes something new, such as a summary.
- The result can hold **fields** for a database and **Markdown** for a search index or an agent.
- For document fields you can ask for a **confidence score** and the place on the page. Low scores can go to a person.
- From audio you get a transcript with speakers, and a summary. From video you also get segments and key frames.
- Most analyzers use a model that you deploy in your Foundry resource. Simple text reading, with `prebuilt-read`, doesn't.

## Worked example

A firm receives 300 invoices a month. `client` is a `ContentUnderstandingClient`, made with the resource's endpoint and a credential:

```python
poller = client.begin_analyze(
    analyzer_id="prebuilt-invoice",
    inputs=[AnalysisInput(url=invoice_url)],
)
result = poller.result()  # waits until it is ready
fields = result.contents[0].fields
name = fields.get("CustomerName")
if name:
    print(name.value, name.confidence)
```

The analysis takes a moment, so the call returns a **poller**, and `result()` waits for the answer. In one test, the customer's name comes back with a confidence of 0.39 and the date with 0.91. The firm accepts fields above a limit that it chose from its own test files. The rest go to a person.

Delivery notes have no analyzer of their own. So the firm makes a custom one with four fields. Its first version called a field "Date", and the note shows three dates. The new description says "The day the goods arrived, next to the signature".

## How to decide

> Look for a prebuilt analyzer first. If none fits, define your own fields. For a single question about a single file, a multimodal model may be enough.

## Common trap

Short field descriptions. The model reads them to find the value, so "Date" or "Number" leaves it guessing. Say which one, and where it usually stands.

## Try it

Design a schema with five fields for a shop receipt. Give each a type, a method and one clear sentence. Then swap it with someone, and see whether they would fill in the same values.
