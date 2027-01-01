Four mechanisms can give Claude a new ability: a built-in tool, a custom tool, a Skill or an MCP server. Choose by three questions. Where must it live? Who looks after it? How does Claude find and start it?

## What to know

| Mechanism | Where it lives | Who maintains it | How Claude finds it |
|---|---|---|---|
| Built-in tool | In the product, or at Anthropic | Anthropic | You switch it on |
| Custom tool | In your application | Your team | Its definition is in the request |
| Skill | A folder with text and scripts | Whoever knows the routine | By its description, then it loads the rest |
| MCP server | A separate process or service | Its owner, perhaps another team | The client asks it for its list |

- A **Skill** brings knowledge: steps, templates, house rules. It costs little until it is used. By itself, it gives no access to an outside system.
- **MCP** brings access, and several applications can share it.
- A **custom tool** is the shortest path when one application needs one function.
- They combine well: MCP reaches the ticket system, and a Skill explains how your team writes a ticket.
- Through the API, a Skill runs in the code execution container, without network access. A Skill that must call a web service won't work there.
- Each extra mechanism is something to secure, update and test.

## Worked example

A finance team has three wishes.

1. "Search the web for exchange rates." A **built-in tool** does this. There is nothing to build.
2. "Write the monthly report our way." The data is already there. What is missing is the method, so it is a **Skill** with the template and a checklist.
3. "Read from the accounting system." Claude Code, the chat app and a nightly job all need it. That is an **MCP server**, looked after by the team that owns the system.

If only the nightly job needed the accounts, a custom tool inside that job would be enough.

## How to decide

> Check built-in tools first. Missing knowledge: Skill. Missing access: a custom tool for one application, MCP for several.

## Common trap

Building an MCP server for something that only one application will ever call. You add a service to run and secure, and nobody shares it.

## Try it

Name three abilities that your agent lacks. For each, choose the mechanism, name who would maintain it, and write one sentence on why the next simplest one isn't enough.
