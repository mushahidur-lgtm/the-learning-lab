Claude chooses tools mainly by reading their descriptions. If two descriptions look alike, it will sometimes choose wrongly.

## What to know

- **A good description answers:** what does the tool do, what input does it take, what does it return, and when is another tool better? Add an example request and the edge cases.
- **Rename tools that overlap.** `analyze_content` and `analyze_document` sound the same. `extract_web_results`, with a description about web pages, doesn't.
- **Split a vague tool** into clear ones with a defined input and output. `analyze_document` becomes `extract_data_points`, `summarize_content` and `verify_claim_against_source`.
- **Look at the system prompt too.** A sentence such as "for every account question, check the customer" can pull Claude towards `get_customer`, even if a good description points elsewhere.

Splitting is about unclear purpose, not about having many tools. Anthropic's documentation also advises the opposite step where it fits: join closely related actions in one tool, for example one pull request tool with an `action` field. In both cases, each tool should have one clear job.

## Worked example

A library's agent has two tools. Claude mixes them up.

```text
Before
  find_item:   "Finds items."
  check_item:  "Checks items."

After
  search_catalogue:
    "Finds books by title, author or topic. Returns up to ten
     titles with their catalogue number. Use it if the user
     doesn't know the number. Doesn't say if a book is available:
     use get_availability for that.
     Example: 'books about bees for children'."

  get_availability:
    "Says where copies of ONE book are, and when they come back.
     Needs a catalogue number such as LB-20318. If you only have
     a title, call search_catalogue first."
```

Now Claude knows the input of each tool, the limits, and the way from one to the other.

One problem remains: "Is the bee book there?" still goes to the wrong tool sometimes. The system prompt says "always search for books first". The team changes this sentence, and the problem is gone.

## How to decide

> When Claude picks the wrong tool, improve the descriptions first. It is the cheapest fix, and usually the root cause.

## Common trap

Building a router that reads keywords, or adding many examples, while each description is still one short line. That treats the symptom and adds something to maintain.

## Try it

Rewrite two similar tool descriptions, so that a stranger could say which tool fits each of five sample requests.
