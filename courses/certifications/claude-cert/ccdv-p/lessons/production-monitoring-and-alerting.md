Watch three things: is it up, is it good, and what does it cost? Most teams only watch the first.

## What to know

- **SLI, SLO, error budget.** The indicator is a measure, such as the share of answers that start within two seconds. The objective is its target, such as 99%. The budget is what may go wrong: here, 1%.
- **Quality needs indicators too:** scores on sampled answers, the rate of refusals, "not found" answers, corrections by users, tasks solved.
- **Cost indicators:** tokens for each task, cache hit rate, spend for each customer.
- **Alert on how fast the budget burns.** Google's reliability books suggest a page if 2% of a 30-day budget is gone in one hour or 5% in six hours, and a ticket for 10% in three days.
- **Use two windows.** A long one shows that it matters. A short one shows that it is still happening.
- **Little traffic makes rates jumpy.** With ten requests an hour, one failure is 10%. Add test traffic, or look at a longer time.
- **Mark each change** of model, prompt, tool or index on the charts.

## Worked example

A legal search tool promises that 99.5% of answers cite a real source. It checks a sample all day. The budget is 0.5% for 30 days.

On Tuesday at 10:00, 5% of the checked answers have a false citation. That is ten times the allowed rate. At this speed, the month's budget is gone in three days. It isn't an outage, and no error was logged. It still needs a person today.

The chart shows a line at 09:40: "index rebuilt". The team returns to the old index. The short window falls within minutes, and the alert ends.

On Thursday, spending for one customer is eight times its usual level, while the number of users is the same. Quality is fine. A loop in the customer's script sends the same request again and again. An alert on spend for each customer finds it on the same day, and not on the invoice.

## How to decide

> For each alert, write down the action. Act now: page someone. Act this week: ticket. No action: dashboard only.

## Common trap

Watching errors and speed while answers slowly get worse. A wrong answer also arrives with status 200.

## Try it

Define one objective each for availability, quality and cost. What would you do when each one fails?
