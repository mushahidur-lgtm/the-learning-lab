With hundreds of developers, settings must be central for what is a rule, and free for what is a preference.

## What to know

- **Managed settings win.** They stand above personal and project settings in Claude Code. Use them for rules that nobody may loosen.
- **Ways to deliver them:** from the admin console, through device management, or as a file on the machine. Cloud sessions read only those from the console.
- **Check that they arrive.** `/status` shows which managed source applies.
- **MCP servers are open by default.** Anyone can add one. An allowlist limits them, and a second setting is needed so that only the managed list counts. Otherwise users can add to it.
- **A gateway** puts sign-in, logs, budgets and routing in one place, and keeps provider keys off laptops. It is one more service that can fail.
- **Telemetry** goes to your own collector. A repository can't turn it on or send it elsewhere. Decide openly what is recorded, and tell people.
- **Shared Skills, prompts and MCP servers are code.** They need an owner, a review, a version and a way to withdraw them.
- **Stay light.** If good tools are forbidden, people use them secretly.

## Worked example

A company with 400 developers finds 70 different MCP servers on its machines. Two of them send code to unknown addresses.

The first idea is a ban. But 11 of the 70 are used every day. The platform team chooses a middle way:

| Level | What it covers |
|---|---|
| Fixed for all | No secrets readable, approved MCP servers only, logs on |
| Set by team | Which of the approved servers, tests and hooks |
| Free | Model, style, personal Skills |

The allowlist is active on Monday, and it changes nothing. Developers can still add their own servers, because their personal lists are still read. Only the second setting, "managed list only", closes that. The team finds it because they tested on a normal laptop, and not only in the console.

New servers can be proposed with a short form: owner, data, permissions, version. An answer comes within two days. Three months later, 24 are approved, and the unknown ones are gone.

## How to decide

> Would breaking this harm others? Make it a managed rule. Does it only make work nicer? Leave it free, and share a good default.

## Common trap

Publishing a policy page and calling it done. A rule that isn't enforced and measured is a wish.

## Try it

Sort five settings of your team into fixed, set by team, and free. Which one would cause the most protest, and why?
