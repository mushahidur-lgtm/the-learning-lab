# Content audit

1 January 2027. Claude compared the course text with official sources, read every lesson of the ten certification courses, and read every practice question. **This is not an independent review.** Claude also wrote most of this material, so a person who holds the certificate should still check it.

The evidence is in the [source register](SOURCE-REGISTER.md), the overview in the [quality matrix](COURSE-QUALITY-MATRIX.md), and the rules in the [review guidelines](CONTENT-REVIEW-GUIDELINES.md).

## Result

- **Exam outlines:** domains, weights and skills of all ten courses match the official guides.
- **Exam facts:** nothing was wrong. Some were missing, most of all for the Microsoft courses. They were added.
- **Lessons:** five statements were incomplete or behind the documentation, and were corrected. Key product facts were compared with the documentation. General advice was read for sense, not proved.
- **Questions:** all 252 (120 CCAO-F, 132 CCDV-F) and 8 drills were read with their answers and explanations. No wrong answer key was found. One explanation in CCDV-F was too absolute and was corrected.
- **Teaching:** nine of the ten courses have no worked examples, and eight have no practice. That is the largest gap.

## What was changed, and why

| Where | Change | Why |
|---|---|---|
| CCAO-F study guide | Fee, validity, question style, retakes, renewal | In the guide, but missing here |
| CCDV-F, CCAR-F, CCDV-P, CCAR-P study guides | Retakes and renewal. Question style where it was missing | You need them to plan an attempt |
| CCAO-F, CCDV-F study guides | Practice always has one right answer | The guides say that each item states how many to choose |
| CCDV-F, mock question configuration-and-sdlc-integration-m1 | The explanation said that nothing overrides managed settings | For a few keys, a stricter value from elsewhere counts. The right answer stays |
| Five Microsoft study guides | Pass mark, time, number of questions, fee, retakes and renewal | They gave none of these |
| AB-100 study guide | An associate certification is also needed. The skill list starts on 11 January 2027 | Passing the exam alone doesn't give the certificate |
| AI-200, AI-300 study guides | They say that Microsoft gives no date for the skill list | The gap was invisible |
| CCAR-F, CLAUDE.md lesson | `/context all` beside `/memory` | The documentation has moved on from the guide |
| CCDV-P, reliability lesson | A full context window also means a cut-off answer | Only half of the advice was there |
| AI-103, multimodal lesson | Pro mode was a preview, and a newer preview has an agentic mode | The feature changed |
| AI-200, container lesson | CPU or memory rules **alone** can't start from zero | They can, together with another rule |
| AI-200, Redis lesson | The rule about switching on the module holds for Redis 7.4 | Redis 8.2 (preview) includes it |
| Nine courses | "Checked" date is now 1 January 2027 | CCDV-F already had it |
| Udemy Picks, two entries | Last updated: December 2026 | Changed on Udemy |

No course, module, lesson or question id changed. Courses that were already imported keep their old text until they are imported again.

## CCAO-F

- **Exam:** guide 1.1, effective 7 December 2026. 70 items (60 scored), 120 minutes, 720, $99, 12 months.
- **Lessons:** 21, the shortest in the library (74 to 117 words). Accurate, each with a rule, a trap and a task. They state the decision and explain little.
- **Questions:** 60 for practice, 60 only for the mock, 4 drills. The mock follows the weights exactly. The right answer is the longest, or as long as the longest, in 15 and 19 of 60. Some wrong answers are easy to rule out, for example in s8-3 and s20-3.
- **Open:** worked examples, and harder wrong answers. The study guide says that version 1.0 had seven domains. The current guide doesn't say so, and the old one wasn't opened, so this is unclear.

## CCDV-F

- **Exam:** guide 1.1, effective 7 December 2026. 70 items (60 scored), 120 minutes, 720, $125, 12 months.
- **Lessons:** 24, each with a worked example. The fullest course. The sums in the examples are right.
- **Questions:** 72 for practice, 60 only for the mock, 4 drills. The mock follows the weights. The right answer is the longest or equal in 22 of 72 and 21 of 60. The product facts in the register were compared with the documentation. The other answers rest on general engineering practice.
- **Open:** nothing that we know of, apart from the independent review.

## CCAR-F

- **Exam:** guide 1.2, effective December 2026. 60 items in 4 of 6 scenarios, 120 minutes, 720, $125, 12 months.
- **Lessons:** 30, clear and short. Where the guide and today's documentation differ (`Task`, `allowed-tools`, `/memory`), the lessons give both.
- **Open:** worked examples, practice, and cases built on scenarios like those in the exam.

**Later the same day.** All 30 lessons were rewritten, each with a worked example. The companies and figures in the examples are invented.

- **Corrected:** some of the newest models answer a forced `tool_choice` with an error. The lessons keep the guide's rule and name strict tools and structured outputs as the way for those models.
- **Added:** a fork carries the conversation along, and other subagents don't. `--bare` skips `CLAUDE.md`. Longer text and `replace_all` are the first help when Edit finds its text twice. Claude Code leaves out Grep and Glob by default on macOS and Linux. Limits for rounds and cost in a pipeline.
- **Where the guide and the documentation differ,** the lessons give both, and questions ask for what both share. Where only the guide's wording fits, the question says so.
- **Confidence:** the guide rejects it as a filter, and uses it to sort work for people. Four lessons now say the same thing: never use the raw score as proof, and compare it with labelled results before you use it to decide who looks first.
- **Practice:** 171 questions, 5 to 9 for each lesson, and 60 others for the mock. The mock has 16, 11, 12, 12 and 9 questions for the five areas. Each question names its source and the points of the outline that it covers, and a script shows that every point has at least one practice question. About half rest on the exam guide alone, because it states design rules that the documentation doesn't.
- **Sample questions:** the guide holds 12. Cases in the older lessons that came from them were replaced. A search for their words and numbers found nothing in the new questions. A comparison of whole questions did: 16 kept the situation of a sample, or most of its answers, in other words. They were replaced with new cases. The principles are the same, because the outline asks for them.
- **Second read:** all 231 questions and the 34 drill cards were answered again from a mixed list, and every answer agreed. This read was not fully blind: the same author had written them shortly before, and had seen many of the right answers in a list about their length. The 16 replaced questions came after it, and were only checked while writing.
- **Open:** an independent reader. The code and settings in the lessons were not run.

## CCDV-P

- **Exam:** guide 1.0, effective November 2026. 70 items (60 scored), 120 minutes, 720, $175, 12 months. Multiple choice and multiple response.
- **Lessons:** 25 short summaries. For a professional exam they name the right decisions and show few trade-offs.
- **Open:** worked examples, practice.

**2 January 2027.** All 25 lessons were rewritten, each with a worked example. The companies, prices and figures in the examples are invented.

- **Corrected:** the lessons told you to slow down after every 429. A spend limit gives a 429 that waiting doesn't solve, and a sudden rise gives one below the normal limits. An answer that stops at `max_tokens` had no advice.
- **Added:** errors inside a stream, later system messages that keep the cache, alerts on how fast an error budget burns, two kinds of test suites, agreement by chance, the break-even of a cascade, a leftover API key that wins over federation, and the setting without which users can widen an allowlist of MCP servers.
- **Names, not numbers:** OWASP's Top 10 for LLM applications has a 2026 edition with another order, so the lessons teach names. NIST has a new version of its framework in draft. The guide names the current one.
- **Other sources:** Anthropic's documentation doesn't cover general operations. Alerts, incidents, overload and staged releases follow Google's reliability books, sampling follows OpenTelemetry, and single topics follow Microsoft, scikit-learn, Evan Miller and Simon Willison.
- **Beta features** are named as such where a lesson depends on them, and questions don't ask for names of parameters or prices.
- **Practice:** 163 questions, 5 to 9 for each lesson, and 60 others for the mock. The mock has 10, 12, 7, 6, 7, 5, 7 and 6 questions for the eight domains. Each question names its source and the points of the outline that it covers, and a script shows that every point has at least one practice question.
- **Different from the exam:** some real questions ask for more than one answer. Here, one answer is always right, and the page says so.
- **Sample questions:** the guide holds 3. Ours were compared with them, and with the questions of CCDV-F and CCAR-F. Six that came too close to one of these were replaced.
- **Second read:** all 223 questions were read again in mixed order. Answers weren't written down and compared with the key this time, as they were for CCAR-F. About 70 wrong answers that were too easy to rule out were replaced after this read and a later review, and one question whose deadline was too short for a batch. The same author wrote and read them, so this finds slips, not blind spots.
- **Open:** an independent reader.

## CCAR-P

- **Exam:** guide 1.1, effective 7 December 2026. 70 items (60 scored), 120 minutes, 720, $175, 12 months.
- **Lessons:** 39, the widest course. The same limit as CCDV-P: little room for trade-offs.
- **Open:** worked examples, practice.

## AI-901

- **Exam:** skills as of 15 April 2026. 700 to pass, 45 minutes.
- **Lessons:** 7 for 2 areas. Right and easy to read. The study guide expects that you can read Python, and the lessons show no code.
- **Open:** worked examples with a little Python, practice.

**Later the same day.** All seven lessons were rewritten, each with a worked example. Four have Python that follows Microsoft's samples. The code was not run, because that needs a paid Azure account.

- **Corrected:** sentiment, key phrases and summaries moved from Azure Language to Foundry models, because Microsoft retires those features on 31 March 2029. Reasoning models take no temperature. A model remembers nothing by itself. Confidence scores exist for document analyzers only.
- **Practice:** 56 questions, 8 for each lesson, and 40 others for the mock. Every skill in the study guide has at least one. The mock has 17 and 23 questions for the two areas, the middle of Microsoft's ranges.
- **Second read:** every question was answered again from a list with mixed answers and no key, and each answer agreed. A review then found that many wrong answers were too easy to rule out. 61 questions were changed, most of them with new wrong answers, and read the same way again. One was reworded because of it. The same author wrote and read them, so this finds slips and second right answers, not gaps in knowledge.
- **Open:** an independent reader, and running the code.

## AI-103

- **Exam:** skills as of 16 April 2026. 700 to pass, 100 minutes.
- **Lessons:** 14. Foundry is named as it is today.
- **Open:** worked examples, practice. Preview features, such as tool guardrails and agentic mode, can change soon.

**Later the same day.** All 14 lessons were rewritten, each with a worked example. Three have Python and one has a pipeline file, all after Microsoft's samples. None of it was run, because that needs a paid Azure account. The numbers in the worked examples are invented.

- **Corrected:** Azure AI Search is called Foundry IQ. Foundry's visual workflows were retired on 1 December 2026. Image Analysis shuts down on 25 September 2028. Azure Language loses sentiment, key phrases and summaries on 31 March 2029. Checks for attacks in documents are off by default. An empty `allowed_tools` list allows every tool.
- **Practice:** 89 questions, 6 to 9 for each lesson, and 50 others for the mock. The mock has 14, 17, 7, 6 and 6 questions for the five areas, from the middle of Microsoft's ranges. The questions were compared with the outline point by point. Every point has at least one question. Two details inside a point are only in the lessons: safety events in monitoring, and video from a reference picture.
- **Second read:** 136 questions and the 32 drill cards were answered again from mixed lists without the key, and every answer agreed. A few wrong answers were then reworded. Three questions were added later and read with their answers: audio, several pictures, and scans. The same author wrote and read them, so this finds slips and second right answers, not gaps in knowledge.
- **Preview features:** agent memory, video with Sora 2 and pro mode are in Microsoft's outline, so the course asks about the idea behind them and says that they are in preview. One drill card uses the evaluator for task adherence, which is in preview too.
- **Open:** an independent reader, and running the code. The outline asks you to apply watermarks. Microsoft's page names the image models that support origin signals, but describes how to switch on watermarks only for text.

## AI-200

- **Exam:** no date on the skill list. 700 to pass, 120 minutes.
- **Lessons:** 9 that hold many exact facts, so this course goes out of date fastest. Most of these facts were compared with the documentation.
- **Open:** worked examples, practice. A few general facts, such as AKS commands and Durable Functions, weren't compared with a source.

**Later the same day.** All 9 lessons were rewritten, each with a worked example. All nine show code: shell, Python, SQL, KQL or Bicep. It follows the documentation, but none of it was run, because that needs a paid Azure account. The numbers in the worked examples are invented. AKS commands and Durable Functions now have a source.

- **Corrected:** AcrPull has no effect in a registry with repository permissions. An HTTP function must answer within 230 seconds, but other functions can run much longer on Flex Consumption. Flex Consumption has no slots. The change feed processor library is for .NET and Java only. A changed secret arrives differently in App Service and in Container Apps. Event Grid stops after 30 attempts or 24 hours. Vector search in Redis doesn't work with the OSS cluster policy. New apps use the Microsoft OpenTelemetry Distro. A CPU rule alone always keeps one replica.
- **Practice:** 86 questions, 7 to 14 for each lesson, and 50 others for the mock. The mock has 12, 14, 12 and 12 questions for the four areas, from the middle of Microsoft's ranges. Every question was tied to a page of the documentation and a point of the outline while it was written. A script then showed that every point has at least one practice question. The pages are in the source register. The questions themselves don't show their page.
- **Second read:** all 136 questions and the 32 drill cards were answered again from mixed lists, and the final answers all agreed. For 46 questions, slips in the answer list showed the key too early, so they were mixed and answered once more. One question rested on a wrong idea about CPU scaling and was replaced before that. The same author wrote and read them, so this finds slips and second right answers, not gaps in knowledge.
- **No question depends on** points where Microsoft's pages disagree: whether an expired lock in Service Bus counts as a delivery, whether App Configuration can watch all keys in Python, whether a vector policy in Cosmos DB can be replaced, and how fast a DiskANN index builds.
- **Open:** an independent reader, and running the code.

## AI-300

- **Exam:** no date on the skill list. 700 to pass, 120 minutes.
- **Lessons:** 14, right on the points that were compared.
- **Open:** worked examples, practice. Evaluation advice and chunk sizes are general practice, without a source.

**Later the same day.** All 14 lessons were rewritten, each with a worked example. Twelve show code, a command or a prompt. It follows the documentation, but none of it was run, because that needs a paid Azure account. The numbers in the worked examples are invented. Evaluation advice and chunk sizes now have a source.

- **Corrected or added:** Low-priority machines are retired, so clusters get Spot machines. A Reader can get the keys saved in a datastore. A package without a version keeps the one from the first build. At most half of the traffic can be mirrored, to one deployment. A model monitor sends "run status changed", not a drift event, and it doesn't work in a network that allows only approved outbound traffic. Prompt flow retires on 20 April 2027. A model deployment that opts out of upgrades stops when its version retires. PTU quota isn't a promise of capacity. Managed compute in Foundry has no content filter of its own.
- **Practice:** 88 questions, 6 to 10 for each lesson, and 50 others for the mock. The mock has 9, 15, 12, 7 and 7 questions for the five areas, from the middle of Microsoft's ranges. Each question names the saved page that it comes from, and a script shows that every one of the 58 points of the outline has at least one practice question.
- **Second read:** all 138 questions and the 32 drill cards were answered again from mixed lists without the key, and every answer agreed. Two questions allowed a second answer, so their wording was made tighter. The same author wrote and read them, so this finds slips and second right answers, not gaps in knowledge.
- **No question depends on** points where Microsoft's pages disagree: whether low-priority machines are still offered, and how much chunks should overlap.
- **Open:** an independent reader, and running the code.

## AB-100

- **Exam:** skills as of 11 January 2027. 700 to pass. Time not stated on its page.
- **Lessons:** 10 that cover a wide outline, so each topic gets a line or two.
- **Requires clarification:** the length of the exam, and the name "AI hub", which the study guide uses and the page that we opened doesn't.
- **Open:** worked examples, practice. Dynamics 365 features vary by region and licence, and were compared only in part.

**Later the same day.** All 10 lessons were rewritten, each with a worked example about a decision. The companies and figures in the examples are invented.

- **Settled:** "AI hub" is a place in Power Apps and Power Automate. Microsoft's pages about prompts and about document models use the name.
- **Still open at Microsoft:** the length of the exam. The mock allows 120 minutes for 50 questions. That is our own choice, and the page says so.
- **Corrected:** A change made directly in production isn't overwritten by the next deployment. It sits in an unmanaged layer on top and hides the deployment. A changed screen is a smaller problem for computer use than for a script. The real limits are speed, cost, credentials and hidden instructions.
- **Added:** what doesn't travel in a solution, the methods of agent evaluation, Agent 365, identities of agents, the sign-in of user or maker, harnesses, A2A, and a calculated business case.
- **Practice:** 102 questions, 6 to 21 for each lesson, and 50 others for the mock. The mock has 20, 18 and 12 questions for the three areas, from the middle of Microsoft's ranges. Each question names the saved page that it comes from, and a script shows that every one of the 74 points of the outline has at least one practice question.
- **Second read:** all 152 questions and the 32 drill cards were answered again from mixed lists. Every answer agreed. In the first try, the answer list had lost three rows, so it was compared and then written again with numbers. By then, part of the key had been seen, so this read was not fully blind. Four questions then got clearer wording. The same author wrote and read them.
- **No question depends on** points where Microsoft's pages disagree: the name Microsoft Copilot or Microsoft 365 Copilot, which harness offers reasoning models, and who gets the reviews of computer use, and whether the in-app help of finance and operations can use virtual entities. For agents that answer about data, Microsoft's tutorial shows them.
- **Thin:** the outline asks for Power Platform Well-Architected for intelligent workloads. The address of that guide now leads to general Copilot Studio guidance, so the course applies the five pillars to an agent by itself.
- **Open:** an independent reader, and trying the features in a real environment. Many are previews.

## Udemy Picks

Not a certification course. All 23 links open and match their exam. Ratings and Personal Plan status are from 30 December 2026.
