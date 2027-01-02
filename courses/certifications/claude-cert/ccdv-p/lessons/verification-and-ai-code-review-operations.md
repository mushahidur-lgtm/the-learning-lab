Agents write code faster than people can read it. Verification must grow too, without becoming a formality.

## What to know

- **Let machines check first:** types, tests, style, security scans. People and AI reviewers should look at what is left.
- **Ask for evidence.** A change comes with its test output or a screenshot. "It should work" isn't evidence.
- **Review in a fresh context.** The session that wrote the code tends to defend it.
- **Start in shadow mode.** The AI reviewer records what it would have said, and blocks nothing. Claude Approvals has an observe mode for this.
- **Calibrate on your own past.** Use old changes with known bugs. Count how many it finds, and how much of what it reports is noise.
- **Gate in steps:** comment, then warn, then block for the kinds of problems where it has proved reliable.
- **Comments don't block by themselves.** Claude's Code Review posts findings. Merging stops only if a required check says so.
- **Sort by risk.** A text change and a change to payments don't need the same people.

## Worked example

A team's merged changes have tripled in three months. Two seniors approve each one, in about 90 seconds. Bugs in production have doubled.

They measure an AI reviewer on 60 old changes, of which 24 had bugs that were found later. It finds 15 of the 24, and adds 30 comments that nobody needs.

As a gate, it would stop good work twice as often as it finds a bug. They look closer. For missing permission checks, it found 7 of 7, with one false alarm. For naming and style, nearly everything was noise.

So they decide:

- Style comments are turned off. The formatter does that.
- Missing permission checks block the merge, after four weeks in shadow mode.
- Everything else is a comment.
- Payments, login and data deletion always need a person who knows the area.

The seniors now read a third of the changes, and read them properly.

## How to decide

> What does a wrong "yes" cost here, and what does a wrong "no" cost? Automate where both are small, or where it has been proved.

## Common trap

Turning on blocking on the first day. After ten false alarms, the team learns to click it away.

## Try it

Choose 20 past changes, with and without bugs. What share of the bugs must a reviewer find before you would let it block?
