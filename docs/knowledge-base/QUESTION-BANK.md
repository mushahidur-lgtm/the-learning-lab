<!-- Made by tools/docs.ts from the course packages. Run npm run docs instead of editing it. -->

# CCAO-F question bank

The 60 questions and 4 sorting drills of the CCAO-F practice page. They were written for this library. **They are not real exam questions**, and nobody from Anthropic has checked them.

The practice page mixes the order of the answers. Here the right one is in bold. To study, use the page itself: this list shows every answer.

| Domain | Weight | Skills | Questions |
|---|---|---|---|
| Task definition and prompting | 15% | 3 | 9 |
| Output evaluation and quality control | 20% | 4 | 12 |
| Capability, model and context selection | 15% | 3 | 9 |
| Workflow design and integration | 18% | 4 | 11 |
| Configuration and knowledge management | 15% | 4 | 9 |
| Responsible use, data protection and governance | 17% | 3 | 10 |

## Task definition and prompting

### S1. Prompt construction

**s1-1.** Priya asks Claude to “write a launch plan for our new app.” The result is generic. Which change would help most?

- **Add the audience, budget, date and the director's format**
- Ask for the plan to be longer and to cover more marketing channels
- Tell Claude to act as a world-class expert and think creatively
- Send the same prompt again in a new chat and keep the better version

Why: The gap is situational information that only Priya has. Role, length and retries don't supply it.

**s1-2.** You want product descriptions that match your brand's style, which is hard to put into words. What's the most effective addition to the prompt?

- **Two or three existing descriptions you consider on-brand, labelled as examples**
- A longer list of adjectives such as warm, confident, playful and modern
- A request that Claude review its own tone before it gives you the answer
- The brand's website address, with a note to follow the style there

Why: Examples show a pattern that adjectives only gesture at. Asking for a self-check doesn't help if Claude never saw the standard.

**s1-3.** A manager's prompt gives role, context and task, but the output can't be pasted into the team's template. What was missing?

- **The output format: the sections and length the template needs**
- A more senior role, so that Claude would know how templates work
- More background on the company's history and its main competitors
- A higher effort level, so that Claude would infer the right layout

Why: Role, context and task were there. Format wasn't. Effort can't recover a template Claude was never shown.

### S2. Task decomposition and sequencing

**s2-1.** You need a 30-page quarterly review built from raw notes. Which approach is best?

- **Extract the key facts, check them, agree an outline, then draft section by section**
- Paste all the notes and ask for the complete review in one detailed prompt
- Ask for all the sections in separate chats at once, then join them together
- Draft the executive summary first, then ask Claude to fill in the evidence

Why: Checking the facts and outline first stops an early error reaching every section. Drafting the summary first puts conclusions ahead of evidence.

**s2-2.** In a staged workflow, Claude pulls figures from ten reports and then analyses them. Where is a human checkpoint most valuable?

- **After extraction, before the analysis uses the figures**
- After the analysis, once all of the conclusions are written
- At the very end, when the report is fully formatted
- Before extraction, while the ten reports are being chosen

Why: An extraction error would flow into every conclusion. Caught later, it means redoing the analysis.

**s2-3.** A colleague splits a two-paragraph email reply into six prompts with a review after each. What's the best feedback?

- **Decomposition suits large or error-prone work; a short reply can be one prompt**
- This is right, because every task benefits from being split into smaller stages
- He should go further and give each of the prompts a separate chat of its own
- He should keep the six prompts but drop the reviews to save himself some time

Why: Staging has a cost. It pays off when errors would spread or the work is large, and neither applies here.

### S3. Prompt diagnosis and iteration

**s3-1.** Claude's summary is accurate but far too technical for the board. What should you do next?

- **Say the readers are non-technical directors and ask for a revision**
- Start a new chat and rewrite the entire prompt from the beginning
- Switch to a more capable model and send the same request again
- Edit the summary by hand, because Claude can't adjust technical depth

Why: The output is close and the gap is one thing: audience. A targeted iteration fixes it.

**s3-2.** After twelve rounds of corrections, Claude keeps returning to ideas you rejected. What's the best move?

- **Start a new chat with a clean prompt that includes what you've learned**
- Write a thirteenth correction that lists every one of the rejected ideas
- Ask Claude to forget all of the earlier messages and then carry on
- Accept the closest version, since more rounds are unlikely to change it

Why: The chat is full of rejected material that keeps influencing answers. A fresh start with a better prompt keeps the learning and drops the clutter.

**s3-3.** A prompt gives poor results. Dana changes the role, context, format and examples together, and the output improves. What's the drawback?

- **She can't tell which change worked, so she can't reuse the lesson**
- Changing the role partway through makes later answers less accurate
- Prompts with more than three elements are usually cut short by Claude
- The improvement is only down to chance, because outputs always vary

Why: Diagnose, then change one thing. Otherwise you get a better result with no insight.

## Output evaluation and quality control

### S4. Output evaluation and fitness for purpose

**s4-1.** Claude's proposal is well written and on brand, but the client asked for three pricing options and it has two. How do you classify it?

- **Needs revision, because it misses a stated requirement**
- Ready, because the quality of the writing makes up for it
- Ready, provided the third option is mentioned on the call
- Unusable, so the whole proposal should be started again

Why: Fitness is judged against requirements. One clear, fixable gap means revision, not a restart.

**s4-2.** Claude drafted a project retrospective. It's complete, but it misreads why the team missed a deadline, for reasons that were never written down. What does it need?

- **Human correction, since only someone who was there knows the reason**
- Another prompt that asks Claude to think harder about the cause
- A more capable model that can infer the reason from the timeline
- No change, since the account is plausible and reads quite well

Why: Claude can't recover undocumented knowledge. More reasoning would only give a more convincing guess.

**s4-3.** What should you do before asking Claude for an important deliverable, so that evaluating it is easier?

- **Write down the criteria that the output has to meet**
- Decide which model you'd switch to if it isn't good
- Ask Claude to promise that it will be fully accurate
- Plan to compare it with a second answer from Claude

Why: Criteria set in advance stop polish from swaying you. Comparing two outputs still leaves you without a standard.

### S5. Hallucination detection and verification

**s5-1.** A client brief from Claude includes market-share figures, two analyst citations and a CEO quote. It's due in an hour. What should you do?

- **Check each one at its source, and cut or flag whatever you can't confirm**
- Ask Claude whether the figures and quotes are accurate, then send the brief
- Remove every number, citation and quote so that nothing can be wrong
- Send it with a footnote saying that parts of it were produced by an AI tool

Why: Verify at the source. Self-confirmation isn't evidence, deleting everything guts the brief, and a disclaimer doesn't correct errors.

**s5-2.** Which detail in a Claude-written article is the strongest warning sign of a fabrication?

- **A precise statistic credited to a study you can't find anywhere**
- A general statement that customer habits have been changing over time
- A paragraph that restates the point made in the introduction
- A sentence that says the evidence on this question is mixed

Why: Specific, checkable claims with no traceable source are the classic pattern. Repetition is a style problem.

**s5-3.** Claude gives you a real, published report as a citation. What still needs checking?

- **That the report actually says what the text claims it says**
- That the report is less than twelve months old at this time
- That the report is cited by at least two other publications
- Nothing more, since a real source confirms the statement

Why: A genuine source can still be misquoted or not support the claim. Existence is only the first check.

### S6. Review depth and escalation

**s6-1.** Which output needs the deepest review?

- **A contract clause that will be sent to a customer for signature**
- A list of name ideas for an internal team planning day
- A summary of a public article for your own background reading
- A first outline for a presentation that you'll rewrite anyway

Why: It's legal, external and hard to reverse. That calls for qualified sign-off.

**s6-2.** Claude drafts patient information for a clinic, and you've checked it carefully against the source. You aren't a clinician. What next?

- **Have a qualified clinician review and approve it before it's used**
- Publish it, because it was checked line by line against the source
- Publish it with a note asking patients to report any mistakes
- Ask Claude to review the text as if it were an experienced doctor

Why: High-stakes content needs someone qualified to judge it. A role prompt isn't a qualification.

**s6-3.** A team gives every Claude output the same 45-minute review, including brainstorm notes. What's the best advice?

- **Set review by the cost of an error and where the output goes**
- Keep it, since a consistent review is the safest option for any team
- Stop reviewing internal outputs, because only external ones matter
- Replace the review with a second Claude chat that checks the first

Why: Review should be proportionate. Some internal outputs still matter a lot, so “internal” alone isn't the test.

### S7. Output adaptation and format selection

**s7-1.** Finance wants quarterly totals from a 4,000-row spreadsheet, and they must be exact. What should you ask for?

- **That Claude calculate them by running code on the file, then spot-check**
- That Claude read through all the rows and state each total in its summary
- That Claude give the totals together with how confident it is in each one
- That Claude calculate them twice in prose, and use them if they match

Why: Exact figures should be computed. Matching prose answers can both be wrong.

**s7-2.** You and Claude will revise a policy document over several rounds, then share it. Which form fits best?

- **An artifact that can be edited, versioned and shared**
- A long inline reply, with each new version sent in chat
- Structured data, so each clause has a field of its own
- A Skill, so Claude can load the policy when relevant

Why: It's something to keep, revise and share. A Skill holds a procedure for Claude, not a document for people.

**s7-3.** Claude's survey themes will be loaded into another system that expects fixed fields. What output should you request?

- **Structured data that matches the field names the system expects**
- A well-written narrative with every theme set in bold type
- A slide for each theme, with the main quotes underneath it
- A chat reply that someone can retype into the other system

Why: The next step decides the format. A system import needs structure, not prose.

## Capability, model and context selection

### S8. Capability selection

**s8-1.** You need a competitor overview with current facts and sources, then a formatted report to share. Which combination fits?

- **Research for cited facts, then an artifact for the report**
- Memory for the facts, then a Skill to store and share the report
- A connector to your email, then code analysis of the results
- Chat on its own, since Claude already knows the market

Why: Match each need to one capability: current and cited means research, and shareable means an artifact.

**s8-2.** A team wants Claude to always follow its nine-step method for writing incident reports, in any chat. What suits this best?

- **A Skill that holds the method and loads when it's relevant**
- Memory, with each of the nine steps saved as its own entry
- Research, so Claude can look up good practice every time
- A Project for every incident, with the steps typed in again

Why: A repeatable procedure that's useful across chats is what a Skill is for.

**s8-3.** For a simple rewrite of one paragraph, a colleague turns on research, three connectors and a large Project. What's the main problem?

- **Unneeded sources add noise and exposure without helping the task**
- Claude can't rewrite text while there are connectors turned on
- Research always replaces the original wording with web content
- Nothing, as more context reliably leads to better quality work overall

Why: Use what the task needs and leave out the rest. Everything required is already in the paragraph.

### S9. Model and effort selection

**s9-1.** You summarise short, similar meeting notes forty times a week. Which setup makes the most sense?

- **A faster model or lower effort, with occasional quality checks**
- The most capable model at top effort, to be safe every time
- A different model each day, so that results can be compared
- The most capable model, but with the notes cut down in length

Why: The work is bounded, frequent and low risk. Top settings add time and cost for little gain.

**s9-2.** You're stress-testing a market-entry strategy with conflicting evidence and large consequences. Which setup fits?

- **A more capable model with higher effort, plus human judgement**
- The fastest model, so you can get through many more versions
- Any model at all, since the prompt alone decides the quality
- The fastest model first, using its answer if it looks sensible

Why: Ambiguity and high stakes are where capability and effort earn their cost, and a person still decides.

**s9-3.** Your default model gives a slightly shallow analysis. The prompt is clear and complete. What's a sensible first adjustment?

- **Raise the effort level, then try a stronger model if it's still short**
- Shorten the prompt so that the model has less information to consider first
- Add several unrelated documents to give the model more context
- Move to a faster model, since it can make more attempts at this

Why: Effort is the smaller lever, so it's a sensible first move. Changing model comes next if that isn't enough.

### S10. Context and memory management

**s10-1.** A very long chat has started ignoring constraints you set at the beginning. What's the best fix?

- **Ask for a summary of decisions and constraints, then start fresh with it**
- Repeat the constraints in capital letters at the end of every message you send
- Carry on, because the model will pick up the constraints again after a while
- Upload the original documents again, so they're the most recent items

Why: A clean chat with a tight summary restores focus. Re-uploading adds to an already crowded context.

**s10-2.** A colleague pastes confidential customer data into an incognito chat “because nothing is kept.” What's wrong with this?

- **Incognito limits what is saved to history and memory, but the data was still shared**
- Incognito chats are visible to the whole team, so customers could be identified
- Incognito chats are used for training, whereas ordinary chats never can be
- Nothing is wrong, as long as the chat is closed when the work is finished

Why: Incognito affects history and memory. It doesn't undo the disclosure, and the chat is still retained for a period.

**s10-3.** Claude keeps mentioning a role you left months ago. What should you do?

- **Update or remove the outdated detail in memory**
- Mention your new role at the start of every chat
- Use only incognito chats from this point onwards
- Choose a stronger model that will ignore old facts

Why: The cause is a stale memory entry, so fix it there. The others work around it forever.

## Workflow design and integration

### S11. End-to-end deliverable workflows

**s11-1.** A director says, “Use Claude to look into expansion.” What should happen first?

- **Clarify the decision, scope, quality bar and deadline**
- Run broad research, then see which themes come out of it
- Draft a report, so that the director has something to react to
- Ask Claude which expansion questions matter most to directors

Why: Research without a defined decision produces volume, not value. Claude can't know what this director needs.

**s11-2.** Which order best suits a cited planning deliverable?

- **Requirements, research with sources, analysis, synthesis, review**
- Research with sources, requirements, synthesis, analysis, review
- Synthesis, research with sources, requirements, review, analysis
- Requirements, synthesis, research with sources, review, analysis

Why: Requirements shape the research, and synthesis rests on analysis. Writing conclusions first invites cherry-picking.

**s11-3.** Two of Claude's research sources disagree on market size. How should the deliverable handle this?

- **Show both figures, explain the difference and say which you used**
- Use the larger figure, because it makes the business case clearer
- Average the two figures and present the result as the market size
- Leave out market size, so the disagreement never comes up at all

Why: Decision-makers need to see material uncertainty. An unexplained average hides it.

### S12. Delegation and workflow redesign

**s12-1.** A weekly status report has five steps. Which one should a person keep entirely?

- **Telling an upset client why their milestone was missed**
- Collecting the updates that were posted in the tracker
- Putting the updates into the standard report format
- Drafting a neutral summary of all the completed work

Why: It depends on a relationship, empathy and accountability. The rest are low-stakes and easy to check.

**s12-2.** Claude drafts replies to routine customer questions. A manager wants them sent automatically. What's the best response?

- **Keep a person approving; widen autonomy only where errors are cheap**
- Agree, because drafts that read well have already shown they can be trusted
- Refuse to use Claude for any customer messages, whatever the subject is
- Agree, provided a line at the end says that the message came from an AI

Why: Sent messages are hard to take back. Human review with careful widening sits between over-delegation and refusal.

**s12-3.** Which factor most strongly suggests a step should be human-reviewed instead of fully AI-executed?

- **A mistake would be costly and difficult to reverse**
- The step takes a person more than one hour to finish
- The step uses information from more than one source file
- The step has to be repeated on a regular weekly schedule

Why: Stakes and reversibility drive oversight. Length and repetition are reasons to delegate, not to hold back.

### S13. Repeatable workflow design

**s13-1.** Sam's prompt gives excellent reports, but colleagues get uneven results with it. What's the most likely fix?

- **Package the inputs, instructions, format and checks in a shared setup**
- Ask Sam to run the report for all of his colleagues from now on
- Tell colleagues to try the prompt several times and pick the best
- Move everyone to the most capable model at its highest effort level

Why: The results depended on things in Sam's head. Building them into a shared setup makes the workflow repeatable.

**s13-2.** A monthly report needs live sales data, exact calculations and a house format. Which design is most repeatable?

- **A connector for data, code for calculations and a Skill for the format**
- A fresh chat each month, with the data pasted in and the format described
- A long chat reused every month, so that Claude recalls how it was done
- A Project holding last month's report, which Claude is told to imitate

Why: Each need gets a dependable part. Imitating last month's report risks copying old numbers.

**s13-3.** You're handing a Claude workflow to another team. Beyond the setup itself, what matters most?

- **Clear inputs, checks, known limits and a named owner**
- A recording of the first time that the workflow ran well
- A promise that the outputs won't need to be reviewed
- The complete chat history from when it was developed

Why: They need to run it, check it and know who maintains it. Raw history buries that.

### S14. Capability communication

**s14-1.** A manager expects Claude to produce error-free financial commentary with no review. What should you say?

- **It speeds up drafting, can misstate figures, and finance should still check them**
- It'll be error-free once the team has refined the prompt over a couple of months
- It shouldn't be used in finance at all, because it sometimes gets the figures wrong
- It's accurate enough that checking one report in every ten would be plenty

Why: Honest framing pairs the benefit with the limit and the control. The others oversell or dismiss.

**s14-2.** A colleague tried Claude once, got a wrong date and calls it useless. What's the most constructive reply?

- **Agree that it can get specifics wrong, and show a task where checked drafts save time**
- Explain that the error must have come from a badly written prompt on their part
- Say the latest models no longer make mistakes with dates, so it's worth a retry
- Agree, and suggest the team waits until the tool is completely reliable to use

Why: Acknowledge the real limit and show value with oversight. Blame and overclaiming both cost trust.

## Configuration and knowledge management

### S15. Project configuration

**s15-1.** A marketing Project needs the rule “always use British spelling.” Where does it belong?

- **Project instructions, since it applies to every chat there**
- Project knowledge, in a separate file about the spelling rules
- A Skill, so that it loads whenever spelling is being discussed
- Each prompt, so that people remember to think about it

Why: It's an always-on behaviour rule, so it goes in instructions. Knowledge is for reference material.

**s15-2.** An agency runs one Project for four clients, and Claude mixes up their terminology. What's the best fix?

- **Give each client a separate Project with its own knowledge**
- Add an instruction telling Claude not to confuse the clients
- Rename the files so that each begins with the client's name
- Ask staff to mention the client's name in all their prompts

Why: Separating work streams removes the cause. Instructions and file names only reduce the odds.

### S16. Connector and knowledge management

**s16-1.** A price list changes every week, and a Project uses an uploaded copy. What's the best change?

- **Connect to the live source, so that Claude reads the current list**
- Upload every new version and keep the old ones for comparison
- Add an instruction saying that the prices could be out of date
- Ask Claude to estimate this week's prices from earlier trends

Why: Frequently changing data suits a connector. Several uploaded versions side by side invite mix-ups.

**s16-2.** When is an uploaded file a better choice than a connector?

- **When everyone must work from one approved, fixed version**
- When the content is updated several times during each day
- When you want Claude to search a whole shared drive for you
- When nobody has the time to keep the content up to date

Why: A snapshot is a strength when the version must not move, such as an approved policy.

### S17. Persistent-instruction design

**s17-1.** Team members add “our readers are nurses, avoid jargon” to nearly every request. What should you do?

- **Move it into the Project's standing instructions**
- Save it in a shared document that people can copy from
- Remind the team to include it without any exception
- Leave it, since repeating it makes the rule stronger

Why: Repeated constraints belong in standing instructions. Copy-paste depends on everyone remembering.

**s17-2.** Which item does not belong in a Project's standing instructions?

- **The deadline and word count for this Friday's article**
- The tone of voice that all of the articles should follow
- The terms that the team has agreed that it won't use
- The audience that every one of the articles is for

Why: It's specific to one request. Left in place, it would mislead every later chat.

### S18. Configuration lifecycle and degradation

**s18-1.** A six-month-old Project starts quoting a retired pricing schedule. Nobody has edited its instructions. Where do you look first?

- **The knowledge files, for an outdated pricing document**
- The instructions, which probably need to be rewritten by now
- The model, which may have become weaker at pricing questions
- The prompts, which staff may be writing too quickly

Why: Wrong facts point to knowledge. The instructions haven't changed, so rewriting them treats the wrong layer.

**s18-2.** After a team Skill is updated, reports start missing their risk section. What's the best first step?

- **Compare the new version of the Skill with the previous one**
- Add the risk section by hand to each of the reports for now
- Switch to a more capable model and run the reports again
- Clear everyone's memory, in case an old preference is there

Why: The timing and the symptom both point at the Skill. Find what changed before you fix it.

**s18-3.** What best prevents a shared Project from slowly getting worse?

- **A named owner who reviews files and instructions on a schedule**
- A rule that no one may change the Project once it has been set up
- A habit of adding new files without ever removing the older ones
- A plan to rebuild it from nothing whenever someone complains

Why: Configurations decay as the world changes. Ownership and regular review catch that. Freezing it guarantees staleness.

## Responsible use, data protection and governance

### S19. Use-case appropriateness

**s19-1.** HR suggests three uses for Claude. Which is inappropriate even with a good prompt?

- **Rejecting applicants automatically, with no human review**
- Drafting a job advert that a recruiter will then edit
- Summarising the company's published leave policy
- Suggesting interview questions for a hiring panel

Why: It's a consequential decision about people with nobody accountable. The topic isn't the problem. The missing human is.

**s19-2.** A colleague wants to install a third-party Skill found online to process client files. What should happen first?

- **Review its source, contents and data access against policy**
- Install it and test it on a small batch of real client files
- Check that it has good ratings and plenty of downloads
- Ask Claude whether the Skill's description sounds safe

Why: Vet it before it touches client data. Popularity isn't a security review, and testing on real files is already exposure.

**s19-3.** The legal team wants Claude to summarise contracts for lawyers, who read the originals before advising. How do you classify this?

- **Appropriate with safeguards, with the review step documented**
- Inappropriate, because contracts are a kind of legal content
- Appropriate with no conditions, as it's only summarising them
- Inappropriate, until Claude can be shown to make no mistakes

Why: Expert review keeps the judgement with the lawyers. Record that safeguard as part of the classification.

### S20. Data protection in practice

**s20-1.** Policy allows only de-identified analysis of employee data. You have an export with names and salaries. What do you do?

- **Remove or replace the identifiers, then upload what's needed**
- Upload it to a Project that only the HR team is able to open
- Upload it in an incognito chat and close it when you're done
- Upload it and ask Claude to anonymise it before analysing it

Why: De-identify first. In every other option the identifiable data has already been shared, against policy.

**s20-2.** Names are gone from a dataset, but it still has job title, office and birth date for a team of nine. What's the concern?

- **People could still be identified by combining those fields**
- Claude can't analyse a dataset once names are removed
- Birth dates have to be written in a standard date format
- There's no real concern, because names are the only identifiers

Why: In small groups, a few ordinary fields can single someone out. Drop or generalise them.

**s20-3.** Before you upload a partner company's document, which question matters most?

- **Do our agreement and policy allow us to share it this way?**
- Is the document short enough for Claude to read all of it?
- Would the partner be impressed by the analysis we'd make?
- Has the document been saved in a format Claude can open?

Why: It isn't your data, so ownership and permission come first. The rest is logistics.

**s20-4.** You need Claude's help wording a reply to a customer complaint that includes their address and account number. What's the best approach?

- **Describe the issue and leave out the personal details**
- Paste the complaint as it is, since it's only one customer
- Paste it, then delete the chat when the reply has been sent
- Paste it, and tell Claude to ignore the personal details

Why: Claude doesn't need the address or account number to help with wording. Share the least that does the job.

### S21. Policy, ethics and diligence

**s21-1.** Staff paste client data into Claude although a clear policy forbids it. Most say they'd never heard of the rule. What kind of gap is this?

- **A training gap: the rule exists, but people don't know it**
- A policy gap: a new and stricter rule needs to be written
- A technology gap: the tool should be taken away from staff
- A capability gap: staff need access to a more capable model

Why: The rule is there and clear. Awareness is what failed, so training is the fix.

**s21-2.** A team starts using Claude to draft performance reviews. The AI policy doesn't mention this at all. What should you do?

- **Raise it as a policy gap and get guidance before going further**
- Go ahead, because anything not mentioned must be permitted
- Send the whole team for training on the policy as it's written now
- Go ahead quietly, and mention it if somebody asks about it

Why: No rule covers it, so training on the current policy can't help. Silence isn't permission for sensitive uses.

**s21-3.** Claude's shortlist of award nominees favours one department. What's the most responsible next step?

- **Check the criteria and inputs for bias, and have people decide**
- Use the list, because an AI doesn't have any personal favourites at all
- Swap a few names so that every department is represented
- Ask Claude to confirm that the shortlist it made was a fair one

Why: Skew can come from the inputs or the criteria. Investigate and keep the decision with people. Swapping names hides the cause.

## Sorting drills

### Who does this step?

Label each workflow step. Choices: Claude does it, Claude drafts, a person reviews, A person keeps it.

| Item | Answer | Why |
|---|---|---|
| Sort 200 internal feedback comments into themes for a planning chat | Claude does it | Low stakes and easy to redo. |
| Tell an employee their role is being cut | A person keeps it | It needs empathy, and a person must be accountable. |
| Write a press release about a product recall | Claude drafts, a person reviews | Claude can draft it, but it's public and hard to take back. |
| Reformat meeting notes into the team template | Claude does it | It's mechanical and simple to check. |
| Decide which supplier wins a major contract | A person keeps it | A consequential judgement someone must own. Claude can help compare. |
| Prepare a proposal for a key client | Claude drafts, a person reviews | A good draft saves hours, but a person approves what the client sees. |
| Suggest ten titles for an internal workshop | Claude does it | A weak idea costs nothing. |
| Summarise a contract for the legal team | Claude drafts, a person reviews | Useful as a draft, checked by someone qualified. |

### Where does it belong?

Put each requirement in the right layer. Choices: Instructions, Knowledge, Skill, Connector, This prompt.

| Item | Answer | Why |
|---|---|---|
| “Always write for a non-technical reader” | Instructions | A rule for every chat in the Project. |
| The approved 2026 brand guide | Knowledge | Fixed reference material. |
| The team's seven-step method for writing case studies | Skill | A procedure to load when that task comes up. |
| The sales pipeline, updated through the day | Connector | It changes constantly, so read the live source. |
| “Make this one 300 words, for Friday” | This prompt | It's true only for this request. |
| Words the company never uses | Instructions | A standing behaviour rule. |
| A signed policy that must not change | Knowledge | You want a fixed snapshot. |
| Files your team edits daily in a shared drive | Connector | An upload would be stale by tomorrow. |

### Is this use appropriate?

Classify each proposed use. Choices: Appropriate, With safeguards, Inappropriate.

| Item | Answer | Why |
|---|---|---|
| Brainstorm themes for a team offsite | Appropriate | Low stakes, with no sensitive data. |
| Reject loan applications automatically | Inappropriate | A consequential decision about people with no human review. |
| Draft client emails that staff approve before sending | With safeguards | Fine while the approval step stays. |
| Analyse de-identified survey results, as policy allows | With safeguards | De-identification is the safeguard, and it has to happen first. |
| Give patients a final diagnosis | Inappropriate | Final medical answers belong to qualified clinicians. |
| Rewrite a public blog post in plainer language | Appropriate | Public content that's easy to check. |
| Score employees for dismissal from their chat messages | Inappropriate | Consequential, intrusive and open to bias. |
| Summarise case law for a lawyer who reads the originals | With safeguards | Expert review is the safeguard. |

### What went wrong?

A setup that used to work has got worse. Find the layer to check first. Choices: Instructions, Knowledge, Skill, Memory.

| Item | Answer | Why |
|---|---|---|
| It quotes last year's price list | Knowledge | Wrong facts point to a stale file. |
| Every reply is suddenly formal, right after someone edited the Project rules | Instructions | The behaviour changed when the rules did. |
| The monthly report lost a section after its method was updated | Skill | The procedure changed, so compare versions. |
| It assumes you still work in your old department | Memory | An outdated personal detail is being carried over. |
| Two answers cite two versions of the same handbook | Knowledge | Duplicate documents are competing. |
| It follows two standing rules that contradict each other | Instructions | The instructions have piled up and need pruning. |
