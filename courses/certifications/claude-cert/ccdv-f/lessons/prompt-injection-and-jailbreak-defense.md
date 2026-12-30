Prompt injection hides instructions in content the agent reads, such as an email or web page. A jailbreak is the user trying to get round the rules.

## What to know

- Treat all outside content as data. Mark it and say that instructions inside it are not to be followed.
- Reduce what an attack could do: fewer tools, narrow permissions, approval for risky actions.
- Screen inputs and outputs, and watch for unusual tool use.
- The most dangerous mix is private data, untrusted content and a way to send data out.

## How to decide

> Assume an injection succeeds. What could it do? Remove that ability first.

## Common trap

Depending on one line in the prompt such as "ignore malicious instructions".

## Try it

List your agent's tools and mark those that would let an attacker take data out.
