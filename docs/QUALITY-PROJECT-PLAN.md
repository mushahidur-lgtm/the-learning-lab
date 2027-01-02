# Learning quality project: findings and plan

1 January 2027. Work happens on the branch `learning-quality-2027-01`, which starts from `main` at `2b3f70b`. Nothing here is published until the owner says so.

## Where we start

- Checks on that commit: formatting, lint, course check, build and 140 unit tests pass. `npm audit` finds nothing. The browser tests last passed on GitHub (58 passed, none skipped).
- Eleven courses. CCAO-F and CCDV-F have a practice page. The other eight certifications have lessons only.
- The practice page comes from one template (`tools/practice.html`) and one file per course (`practice.json`). `tools/course.ts` builds and checks it. The app shows it in a locked frame (`src/course/PracticeFrame.tsx`). That is enough for all eight courses, so no second engine is needed.
- Backup, restore, import preview, revision dates, weak topics, course maps and planned sessions exist and have tests.

## Rules for every phase

- Course, module, lesson and question ids stay, so progress, exam results and study history stay.
- No new package, database change, paid service or changed GitHub or Supabase setting without the owner's yes.
- Tests use made-up data, never the live database.
- Course text is our own wording. It says what was checked, and never claims a review that didn't happen.
- Each phase ends with the full checks and its own commits. Publishing is a separate yes.

## The six phases

| Phase | What changes | Files | Main risk | Done when |
|---|---|---|---|---|
| 1. Course accuracy | Sources checked, wrong facts corrected, review state recorded | `courses/`, `docs/content-quality/` | Calling something checked that wasn't | Every course has an audit entry, and every open point is named |
| 2. Practice for eight courses | Questions, drills, a daily five and mock exams. AI-901 first, then the other seven | `practice.json`, `course.json`, `index.html` and lessons of each course, `library.json` if needed, tests | Weak questions. Changing a course from standard to interactive | Each page passes `course:check`, an update keeps progress in a test, and the questions have been read a second time |
| 3. Revision and study | First a written review. Then only the changes it supports | `src/revise.ts`, `src/Revision.tsx`, `src/Study.tsx`, `docs/product-improvements/` | Numbers that look exact but aren't | Overdue, hard and weak in practice can be told apart, with tests |
| 4. Security settings | Owner checklist, storage migration readiness, GitHub guide, test matrix | `docs/security/`, tests only for real gaps | Calling a setting done without seeing it | Each setting is marked verified, not verified or waiting for the owner |
| 5. Recovery | Test plan, validation report, owner checklist | `docs/recovery/`, tests only for real gaps | Touching live data | The plan uses a separate project, and the tests that exist are run again |
| 6. Final review | Documents agree with the product, six user journeys, full test run | `docs/final-review/`, `CHANGELOG.md`, existing documents | Overwriting old reports | The full run on GitHub passes, and every open point has an owner |

Database structures touched: none planned. `supabase/migrations/20261231200000_course_file_types.sql` stays unapplied until the owner decides.

## Decisions already made

- **Worked examples.** Nine of the ten certification courses have none. They are added course by course in phase 2, with that course's questions, and not all at once in phase 1.
- **Single answer only.** Four of the five Claude guides say that each item states how many answers to choose. The practice page supports one right answer. It stays that way for now, and each course says so. Changing it would touch saved answers and results.
- **Independent review.** Nobody with one of these certificates has reviewed the courses. Until a named person does, no course is marked as independently reviewed.

## Phase 2, first course: AI-901

Planned on 1 January 2027, after phase 1 was published. Branch `practice-ai-901`.

- **What changes:** the seven lessons get worked examples and current facts. The course gets a practice page with its own questions, four sorting drills, and a short and a full mock exam. Lesson and module ids stay.
- **Files:** everything in `courses/certifications/microsoft-cert/ai-901/`, `older` in `courses/library.json`, `tools/practice.html` for the daily five, tests, and the documents that say which courses have practice.
- **Database:** nothing.
- **Risks:** a course goes from standard to interactive, which could cost progress if the import were wrong. Microsoft's Python samples change often. Questions could have a second right answer.
- **Done when:** `course:check` passes without the exception for older courses. A test updates the old version to the new one and finds progress, notes and reviews unchanged. The mock follows the exam weights. Every skill in the study guide has a question. Every question has been read a second time.
- **Found on the way:** the daily five ignored how long ago a question was answered once all were right. Fixed in the template, so CCAO-F and CCDV-F change too.
- **Next:** the other seven courses, in the same way.

## Phase 2, second course: AI-103

Planned on 1 January 2027, after AI-901 was published. Branch `practice-ai-103`.

- **What changes:** the 14 lessons get worked examples and current facts. The course gets 89 practice questions, 6 to 9 for each lesson, four sorting drills, and a mock exam with 50 questions of its own, short and full. Lesson and module ids stay.
- **Out of date in the course today:**
  - Azure AI Search is now called Foundry IQ.
  - The visual workflows in Foundry were retired on 1 December 2026. Microsoft points to Agent Framework.
  - Groundedness detection in Content Safety retires on 30 April 2027. Microsoft suggests its evaluators or a check of your own. An evaluator scores answers and doesn't block them.
  - Image Analysis in Azure Vision shuts down on 25 September 2028.
  - Detection of attacks in documents is off until someone turns it on.
  - Azure Language loses sentiment, key phrases and summaries on 31 March 2029.
  - Translator can now use a language model of your choice.
- **Files:** everything in `courses/certifications/microsoft-cert/ai-103/`, `older` in `courses/library.json`, tests, and the documents that say which courses have practice.
- **Database:** nothing. **Template:** nothing.
- **Risks:** the exam's outline is from April 2026 and some products changed since. Where the two differ, a lesson says both. A question touches a preview feature only where Microsoft's outline names it. It then asks for the idea, and the explanation says that it's a preview.
- **Done when:** the same conditions as AI-901. Wrong answers are believable, which AI-901 needed a second round for.

## Phase 2, third course: AI-200

Planned on 1 January 2027, after AI-103 was published. Branch `practice-ai-200`.

- **What changes:** the nine lessons get worked examples and current facts. The course gets practice questions for each lesson, four sorting drills, and a mock exam with 50 questions of its own, short and full. Areas with more in Microsoft's outline, such as PostgreSQL and container orchestration, get more questions. Lesson and module ids stay.
- **Wrong or out of date in the course today:**
  - The AcrPull role works only in registries with the older permission mode. In registries with repository permissions (ABAC), the role is Container Registry Repository Reader.
  - Long work does not rule out Azure Functions. Flex Consumption has a default limit of 30 minutes and no maximum. What is limited to 230 seconds is the answer to an HTTP request.
  - Flex Consumption has no deployment slots, and Linux apps on the old Consumption plan must move by 30 September 2028.
  - The change feed processor library exists for .NET and Java only. Python uses the pull model or a Functions trigger.
  - A changed secret reaches an app differently in App Service and in Container Apps.
  - New apps use the Microsoft OpenTelemetry Distro. The Azure Monitor distro still works for existing ones.
  - Event Grid stops after 30 attempts or 24 hours, whichever comes first, and never retries some errors.
  - Vector search in Azure Managed Redis does not work with the OSS clustering policy.
  - In Container Apps, a CPU or memory rule alone always keeps one replica.
- **Where Microsoft's own pages disagree:** whether an expired Service Bus lock counts as a delivery, whether the Python provider for App Configuration can watch all keys, whether a Cosmos DB vector policy can be replaced, and how fast a DiskANN index builds. No question depends on these.
- **Files:** everything in `courses/certifications/microsoft-cert/ai-200/`, `older` in `courses/library.json`, tests, and the documents that say which courses have practice.
- **Database:** nothing. **Template:** a small fix, found while checking at phone width. Long names and wide tables were cut off, in CCDV-F too. Tables now scroll in a box of their own, as in the app. So all five practice pages were built again. Their questions didn't change.
- **Risks:** a question about roles or secrets is only fair if it names the mode or the service. Numbers change often, so questions ask for decisions, and numbers go in the explanations.
- **Done when:** the same conditions as AI-103. Each question also names the saved page it comes from, and a script shows that every point of the outline has a question.

## Phase 2, fourth course: AI-300

Planned on 1 January 2027, after AI-200 was published. Branch `practice-ai-300`.

- **What changes:** the fourteen lessons get worked examples and current facts. The course gets practice questions for each lesson, four sorting drills, and a mock exam with 50 questions of its own, short and full. Lesson and module ids stay.
- **Wrong, out of date or missing in the course today:**
  - Azure Machine Learning retired low-priority machines on 31 March 2026. Clusters that ask for them now get Spot machines. The price varies, and there is no refund when a machine is taken away.
  - A Reader of the workspace can see the keys saved in a datastore. That is a reason for identity-based access, and the lesson didn't say so.
  - "Fix the version" is right for data and components. For environments it is not the whole story: a package without a version keeps the one from the first build, and security updates to the base image need a new deployment.
  - Mirrored traffic has limits: one deployment at a time, 50% at most, and not on Kubernetes endpoints.
  - A model monitor that passes its limit doesn't send a drift event. It sends "run status changed", and a filter on a tag finds it. The event "dataset drift detected" belongs to the old version. Schedules in the current SDK can't start from an event.
  - Microsoft retires prompt flow on 20 April 2027. So variants are taught as prompt files in Git and versions of an agent.
  - Opting out of automatic model upgrades pins the version, but the deployment stops working when the model retires.
  - Model monitoring doesn't work with a managed network that allows only approved outbound traffic.
  - Online endpoints can't scale to zero. Batch endpoints can, and they accept Microsoft Entra ID only.
  - Model stages exist only in the MLflow SDK. You can't deploy from a stage, and studio doesn't show them.
  - Removing the private endpoint of a Foundry project doesn't make the project public.
  - Having PTU quota doesn't mean that capacity is available. So create the deployment first, and buy the reservation after.
  - Managed compute in Foundry has no content filter of its own. The app must call one.
  - A minimum score works on the result of a single vector search. On the joined score of a hybrid search it works badly, because those scores are small and change a lot. (A preview setting can filter each vector query before the results are joined.)
- **Where Microsoft's own pages disagree:** some pages still offer low-priority machines, and the advice on chunk overlap is 10–15% in one place and 25% in another. No question depends on these.
- **Files:** everything in `courses/certifications/microsoft-cert/ai-300/`, `older` in `courses/library.json`, tests, and the documents that say which courses have practice.
- **Database:** nothing. **Template:** nothing.
- **Risks:** Azure Machine Learning and Foundry both have projects, endpoints and managed compute, so each question must say which service it is about. Previews and limits change often, so questions ask for decisions, and numbers go in the explanations.
- **Done when:** the same conditions as AI-200.

## Phase 2, fifth course: AB-100

Planned on 1 January 2027, while AI-300 was being published. Branch `practice-ab-100`, which starts from the last commit of AI-300.

- **What changes:** the ten lessons get worked examples and current facts. The course gets practice questions for each lesson, four sorting drills, and a mock exam with 50 questions of its own, short and full. Lesson and module ids stay.
- **Wrong, out of date or missing in the course today:**
  - Copilot Studio now has three harnesses (Microsoft Copilot, Customer Conversation and standard). The course doesn't mention them. Microsoft's outline doesn't use the word either, so the course gets one table and a few questions about them, not more.
  - The lesson about releases says that the next deployment overwrites a change made in production. Normally it is the other way round: a change to a managed agent sits in an unmanaged layer on top, and hides what the deployment brings until someone removes that layer. An environment can also block such changes.
  - The lesson about extensibility says that a change to the screen can break computer use. Microsoft says that computer use adapts to such changes, and that scripts (RPA) are the ones that break. The real limits are speed, cost, credentials and hidden instructions on the screen.
  - Some settings don't travel in a solution: Application Insights, manual authentication, channels, sharing and connections.
  - MCP needs generative orchestration, and a topic can't call an MCP server directly. Changes on the server arrive by themselves, which is also a risk.
  - An event trigger of an agent on the standard harness runs with the credentials of the maker.
  - Microsoft's page says that the old ERP MCP server with 13 fixed tools ends on 1 October 2026. The testing tool RSAT has no support after 15 May 2027.
  - Agent evaluation in Copilot Studio, with its test methods, is missing. So are Agent 365, agent identities in Microsoft Entra, and the choice of who signs in to a tool.
  - "AI hub" is a place in Power Apps and Power Automate for prompts and AI models. This was open in the audit. Microsoft's pages about prompts and AI Builder use the name.
- **Where Microsoft's own pages disagree:** the product is called Microsoft 365 Copilot on some pages and Microsoft Copilot on others. Reasoning models are a preview in the standard harness on one page, and belong only to the Microsoft Copilot harness on another. Reviews of computer use go to a person that you choose on one page, and only to the maker on another. Live data from finance and operations, through virtual entities, works as knowledge for agents on one page, and isn't supported for the in-app help on another. No question depends on these.
- **Without a page of its own:** the outline asks to apply Power Platform Well-Architected to intelligent workloads. The address of Microsoft's guide about that now leads to general Copilot Studio guidance. So the course teaches the five pillars, applied to an agent.
- **Files:** everything in `courses/certifications/microsoft-cert/ab-100/`, `older` in `courses/library.json`, tests, and the documents that say which courses have practice.
- **Database:** nothing. **Template:** nothing.
- **Risks:** names change fast, many features are previews, and Dynamics 365 differs by region and licence. So questions ask for decisions, and numbers go in the explanations. Microsoft doesn't publish the length of this exam, so the time of the mock is our own choice and the page says so.
- **Done when:** the same conditions as AI-300.

## Phase 2, sixth course: CCAR-F

Planned on 1 January 2027, while AB-100 was being published. Branch `practice-ccar-f`.

- **What changes:** the thirty lessons get worked examples and current facts. The course gets practice questions for each lesson, four sorting drills, and a mock exam with 60 questions of its own, short and full. Lesson and module ids stay.
- **Wrong, out of date or missing in the course today:**
  - Forcing a tool with `tool_choice` (`any`, or one named tool) fails with an error on some of the newest Claude models. The guide teaches it as a guarantee. The lessons keep the guide's rule, and name the alternatives: strict tools and structured outputs.
  - A fork of a conversation is now also a kind of subagent, and it does inherit the conversation. Every other subagent starts fresh, as the guide says.
  - `--bare` runs skip `CLAUDE.md`. A pipeline that depends on that file must not use it.
  - If Edit finds its text twice, a longer piece of text or `replace_all` is the first fix today. The guide's answer is Read and then Write.
  - On macOS and Linux, Claude Code now leaves out Grep and Glob by default and searches through Bash. The question of content or file name stays the same.
  - MCP tools are found by search when needed, by default. The guide says that all tools are available at once.
  - `PostToolUse` can replace a result before Claude reads it. The course says "tidy", without saying how.
  - Worked examples, and cases like the guide's six scenarios, are missing.
- **Where the guide and the documentation disagree:** the name of the tool that starts subagents (`Task` or `Agent`), what `allowed-tools` does in a skill, `/memory` or `/context all`, two to four examples or three to five, and a few tools or up to 30 to 50. Lessons give both. Questions ask for the idea that both share. Where only the guide's wording fits, the question says "in the exam guide". More such points: the guide puts the tool for subagents into `allowedTools`, while the documentation says that this list only approves tools in advance. The guide prefers several narrow tools, and the documentation also advises joining related ones. The guide's fields for errors (`errorCategory`, `isRetryable`) are a team's own, and only `isError` belongs to MCP. The guide rejects confidence as a filter, and uses it to sort work for people: the lessons explain both.
- **Not copied:** the guide has 12 sample questions. Ours must use other cases, numbers and wording, and not only other nouns. Whole questions are compared, not just words. Cases that the older lessons had taken from these samples were replaced.
- **Files:** everything in `courses/certifications/claude-cert/ccar-f/`, `older` in `courses/library.json`, tests, and the documents that say which courses have practice.
- **Database:** nothing. **Template:** nothing.
- **Risks:** Claude Code changes every week, so numbers and version details stay out of the questions. Thirty lessons is the largest course so far. The last area has six lessons but only nine mock questions, so each of its lessons gets at least one, not two.
- **Done when:** the same conditions as AB-100.

## Phase 2, seventh course: CCDV-P

Planned on 2 January 2027, after CCAR-F was published. Branch `practice-ccdv-p`.

- **What changes:** the 25 lessons get worked examples and current facts. The course gets practice questions for each lesson, four sorting drills, and a mock exam with 60 questions of its own, short and full. Lesson and module ids stay.
- **Too simple, out of date or missing in the course today:**
  - Not every 429 is solved by waiting. A spend cap of the usage tier gives a 429 without `retry-after`, and a sudden rise can give one below the normal limits.
  - A response that stops at `max_tokens` has no branch in the reliability lesson. An error can also arrive inside a stream, after the status 200.
  - Instructions can change during a conversation without losing the cache, through a later system message, on newer models only. Clearing old tool results does lose it.
  - Cached reads cost a tenth of the input price on many models, but less on the newest.
  - The SDK's cost figure is an estimate, and its `usage` field leaves out subagents.
  - A forgotten `ANTHROPIC_API_KEY` silently wins over workload identity federation.
  - OWASP published a new Top 10 for LLM applications in 2026, with other numbers. Lessons use names, not numbers. NIST has a draft 2.0 of its framework open for comment, while the exam guide names the current one and its Generative AI Profile.
  - Worked examples and the trade-offs between two right-looking answers are missing.
- **Not copied:** the guide has 3 sample questions (mixed stop conditions in one retry path, a judge with position bias, and a support agent that emails customer data). Ours use other situations. They are also compared with the questions of CCDV-F and CCAR-F, which cover nearby topics.
- **Different from the real exam:** the real one has 70 questions, of which 60 count, and some ask for more than one answer. Here one answer is always right. The mock keeps the real pace: 60 questions in 103 minutes, as in CCDV-F.
- **Files:** everything in `courses/certifications/claude-cert/ccdv-p/`, `older` in `courses/library.json`, tests, and the documents that say which courses have practice.
- **Database:** nothing. **Template:** nothing.
- **Risks:** several features are in beta or differ between models and platforms, so lessons say so and questions don't ask for names or prices. General operations topics (alerts, incidents, sampling, A/B tests) are not in Anthropic's documentation, so their sources are Google's reliability books, OpenTelemetry, OWASP, NIST and a few known articles.
- **Done when:** the same conditions as CCAR-F.
