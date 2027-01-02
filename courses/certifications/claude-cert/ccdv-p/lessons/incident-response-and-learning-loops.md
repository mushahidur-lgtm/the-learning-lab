First limit the harm, then find the cause. Afterwards, make sure that it can't return unnoticed.

## What to know

- **Triage:** who is affected, how badly, and is it still growing?
- **Mitigate with what is ready:** roll back, switch to a fallback, turn a feature off, or send cases to people. Understanding can wait.
- **Share the roles.** One person leads. One group changes the system, and nobody else. One person informs others. Write down each step and its time.
- **Communicate early.** Say what you know, what you don't, what users can do, and when you will write again.
- **Quality can be an incident.** A sharp fall in right answers needs the same process, even if no error was logged.
- **Learn without blame.** Ask what made the mistake possible. Each action has an owner and a date.
- **Close the loop:** real failures become test cases, and the signal that was missing becomes an alert.

## Worked example

On Friday at 16:00, a bank's assistant starts to quote old interest rates. There are no errors. The first report comes from a branch.

- **16:10** Triage: savings questions only, about 200 an hour, still going on.
- **16:15** The lead turns off answers about rates. Users see "please ask your branch" and a phone number. The harm stops, and the cause is still unknown.
- **16:20** First message: "Some answers about savings rates since 15:30 may be wrong. We have stopped them. Next update at 17:00."
- **16:40** A colleague wants to add "always use new rates" to the live prompt. The lead says no: it is untested, and it would hide the cause.
- **17:05** The change log shows that a cache of documents was restored from a backup at 15:28. They refresh it, test 30 questions, and turn the answers on again.

The review on Monday finds two gaps. No test checked the date of a rate, and no alert watched the age of documents. Both are added. The 30 questions join the regression suite. Customers who got wrong answers are contacted.

## How to decide

> Was anything changed shortly before? Take it back first, and investigate afterwards. Nothing to take back? Turn off the smallest part that causes harm.

## Common trap

Editing the live prompt during the incident, with no test and no record. Now you have two unknown changes.

## Try it

Write the first three messages that you would send when answers suddenly get worse.
