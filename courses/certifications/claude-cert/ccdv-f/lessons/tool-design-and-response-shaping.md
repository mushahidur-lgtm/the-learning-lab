A tool is an interface for a reader who sees only its name, its description and its schema. If Claude uses a tool badly, look there first.

## What to know

- **Description:** say what the tool does, when to use it, when not to, and what it returns. Three or four sentences are a good start. It is the strongest influence on correct use.
- **Inputs:** use specific fields with types, allowed values and an example. `room_code`, "two letters and three digits, such as HB214", beats a free text called `query`.
- **Result:** return only what the next step needs, with names and IDs that Claude can use. Offer filters, or pages for long lists.
- **Errors:** return them as a result with `is_error` set to true. Say what went wrong and what to try.
- **Execution side:** client tools run in your code. Server tools, such as web search and code execution, run at Anthropic. Use your own side for private systems.
- **Approval:** reading can be automatic. Anything that spends, sends or deletes should wait for a person.
- **The set:** a few tools for whole tasks work better than one for every API endpoint. Similar tools cause wrong choices. With very many, use tool search, which loads a definition only when it is needed.
- `tool_choice` can be `auto`, `any`, `tool` or `none`. Several of the newest models reject `any` and `tool`, so a clear description matters even more.

## Worked example

`get_customer` returns the whole record: 180 fields, about 6,000 tokens. The agent calls it ten times in one chat and gets slower each time.

The next step only ever needs the name, the plan, the status, the open balance and the last order. The team returns those five, and adds an option, `detail: "full"`, for the rare cases. A missing customer now gives "No customer with ID 4471. Search by email with `find_customer`." Before, it was only "404".

## How to decide

> Could a new colleague use this tool correctly from its description alone? If not, improve the text before you touch the prompt.

## Common trap

Wrapping every API endpoint as a tool. Claude then has to work out your system's details, and each extra step is another chance to go wrong.

## Try it

Take one tool with a long response. Cut it to the five fields that the agent really uses. Then rewrite its most common error so that Claude knows what to do next.
