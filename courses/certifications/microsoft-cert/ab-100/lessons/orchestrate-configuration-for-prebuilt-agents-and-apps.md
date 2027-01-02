Microsoft delivers many agents ready to use. The architect decides which ones to turn on, in which order, and with which data.

## What to know

**Finance and supply chain**

- The **Account Reconciliation Agent** finds differences between ledgers and suggests what to do. The **Procurement Agent** reads and writes emails to suppliers.
- The **agent deployment wizard** in the Power Platform admin center checks an environment and installs such agents.
- The **ERP MCP server** lets your own agents use data, forms and actions. The rights of the signed-in user still count.

**Customer apps**

| Agent | Job |
|---|---|
| Sales Qualification Agent | Researches leads and writes to them |
| Sales Opportunity Agent | Watches open deals for risks |
| Case Management Agent | Creates, updates, resolves and closes cases |
| Customer Intent Agent | Finds out what customers want |
| Customer Knowledge Management Agent | Writes articles from closed cases |
| Quality Assurance Agent | Judges conversations in the contact center |

**In Microsoft Copilot**

- The **Sales agent** connects Outlook and Teams with the CRM, either Dynamics 365 or Salesforce. Set up the connection, choose the tables, and add synonyms.
- The **Service agent** brings cases and customers into Copilot. Installing it in Microsoft 365 and preparing the Customer Service environment are two tasks for two administrators.
- **Researcher** writes long reports with sources from the web and your work. For a quick summary, normal Copilot is enough.

**Power Platform.** **AI hub** in Power Apps and Power Automate is the place for prompts and AI models, for example to read documents.

**Knowledge in finance and operations**

| Goal | How |
|---|---|
| Let an agent answer about live data | Add **virtual entities** from Dataverse as knowledge |
| Add your own guides to the in-app help | Upload files to the agent *Copilot for finance and operations apps* in Copilot Studio |
| Use SharePoint in the in-app help | Add your own topic to that agent |

By default, the in-app help knows only Microsoft's public documentation. After a change: wait for **Ready**, test, **publish**, and start a new chat.

**Order of work:** check licence and region, turn on for a test group, measure, then widen. Each feature gets an owner.

## Worked example

A trading company wants its closing rules in the help of Dynamics 365 Finance:

1. The finance team chooses one current PDF and removes two old ones.
2. In Copilot Studio, they open the agent in the environment that belongs to Finance, and upload the file.
3. The status changes to Ready. They ask five real questions in the test pane.
4. They publish. A user asks in Finance and still gets the old answer.
5. The user closes the chat and opens a new one. Now the answer names the closing rules.

The team also decides who replaces the file next year.

## How to decide

> Does a prebuilt agent cover most of the need? Configure it, and extend it if something is missing. Build only what is left.

## Common trap

Adding texts about other subjects to the in-app help. It treats everything as help for the product, so the answers become misleading.

## Try it

Choose three prebuilt agents for one department. For each, list the licence, the data, the test group and the owner.
