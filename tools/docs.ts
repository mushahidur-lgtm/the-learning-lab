// Writes docs/knowledge-base/COURSE-CATALOGUE.md and QUESTION-BANK.md from the course packages, and the PDFs from the Markdown. Don't edit those by hand.
// Run: npm run docs
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Practice } from "./course.ts";

const DOCS = new URL("../docs/", import.meta.url),
  COURSES = new URL("../courses/", import.meta.url),
  read = (f: URL) => readFileSync(f, "utf8").replaceAll("\r\n", "\n");
const cell = (s: unknown) =>
  String(s ?? "")
    .replaceAll("|", "\\|")
    .replaceAll("\n", " ");
const NOTE = "<!-- Made by tools/docs.ts from the course packages. Run npm run docs instead of editing it. -->\n\n";

const library = JSON.parse(read(new URL("library.json", COURSES))) as {
  children: { title: string; courses: string[] }[];
}[];
const packs = (readdirSync(COURSES, { recursive: true }) as string[])
  .map(f => f.replaceAll("\\", "/"))
  .filter(f => f.endsWith("course.json"))
  .map(f => ({ dir: f.replace("course.json", ""), ...JSON.parse(read(new URL(f, COURSES))) }));
const groups = library
  .flatMap(t => t.children)
  .map(g => ({ title: g.title, courses: g.courses.map(id => packs.find(p => p.id === id)!) }));
const count = (c: any) => c.modules.reduce((n: number, m: any) => n + m.lessons.length, 0),
  weight = (w?: number[]) => (w ? (w[0] === w[1] ? `${w[0]}%` : `${w[0]} to ${w[1]}%`) : "");
writeFileSync(
  new URL("knowledge-base/COURSE-CATALOGUE.md", DOCS),
  `${NOTE}# Course catalogue

Every course, module and lesson in this repository, with the source of each outline. These are study notes, not official exam material.

| Course | Title | Modules | Lessons | Outline from | Checked |
|---|---|---|---|---|---|
${groups
  .flatMap(g => g.courses)
  .map(
    c =>
      `| [${c.code}](#${c.code.toLowerCase()}) | ${cell(c.title)} | ${c.modules.length} | ${count(c)} | [${cell(c.source.label)}](${c.source.url}) | ${c.source.checked} |`,
  )
  .join("\n")}

${groups.map(g => `## ${g.title}\n\n${g.courses.map(c => `### ${c.code}\n\n**${c.title}.** ${c.description ?? ""}${c.type === "interactive" ? " It has its own practice page." : ""}\n\n${c.modules.map((m: any) => `**${m.title}**${m.weight ? `, ${weight(m.weight)} of the exam` : ""}\n\n${m.lessons.map((l: any) => `- ${l.file ? `[${l.title}](../../courses/${c.dir}${l.file})` : `${l.title} (no text)`}`).join("\n")}`).join("\n\n")}`).join("\n\n")}`).join("\n\n")}
`,
);

/** CCAO-F's questions, in the order of its lessons. */
const ccao = packs.find(p => p.id === "ccao-f"),
  practice = JSON.parse(read(new URL(`${ccao.dir}practice.json`, COURSES))) as Practice;
const DOM: [string, number][] = ccao.modules.map((m: any) => [m.title, m.weight[0]]),
  SK: [string, number, string][] = ccao.modules.flatMap((m: any, i: number) =>
    m.lessons.map((l: any) => [l.id, i, l.title]),
  );
const QB = practice.questions.map(q => [q.lesson, q.question, q.answers, q.why, q.id] as const),
  DR = practice.drills.sets.map(
    d =>
      [
        d.id,
        d.title,
        d.about,
        d.groups,
        d.items.map(i => [i.text, d.groups.indexOf(i.answer), i.why] as const),
      ] as const,
  );
writeFileSync(
  new URL("knowledge-base/QUESTION-BANK.md", DOCS),
  `${NOTE}# CCAO-F question bank

The ${QB.length} questions and ${DR.length} sorting drills of the CCAO-F practice page. They were written for this library. **They are not real exam questions**, and nobody from Anthropic has checked them.

The practice page mixes the order of the answers. Here the right one is in bold. To study, use the page itself: this list shows every answer.

| Domain | Weight | Skills | Questions |
|---|---|---|---|
${DOM.map(([name, w], i) => `| ${name} | ${w}% | ${SK.filter(k => k[1] === i).length} | ${QB.filter(q => SK.find(k => k[0] === q[0])![1] === i).length} |`).join("\n")}

${DOM.map(
  ([name], i) =>
    `## ${name}\n\n${SK.filter(k => k[1] === i)
      .map(
        k =>
          `### ${k[0].toUpperCase()}. ${k[2]}\n\n${QB.filter(q => q[0] === k[0])
            .map(
              q =>
                `**${q[4]}.** ${q[1]}\n\n${q[2].map((a, j) => `- ${j === 0 ? `**${a}**` : a}`).join("\n")}\n\nWhy: ${q[3]}`,
            )
            .join("\n\n")}`,
      )
      .join("\n\n")}`,
).join("\n\n")}

## Sorting drills

${DR.map(d => `### ${d[1]}\n\n${d[2]} Choices: ${d[3].join(", ")}.\n\n| Item | Answer | Why |\n|---|---|---|\n${d[4].map(x => `| ${cell(x[0])} | ${d[3][x[1]]} | ${cell(x[2])} |`).join("\n")}`).join("\n\n")}
`,
);

/** Name of the PDF, and the files in it */
const PDFS: Record<string, string[]> = {
  "user-guide/Learning-Lab-Complete-Guide": [
    "USER_GUIDE",
    "USER_JOURNEYS",
    "STUDY_FLOW",
    "SITE_NAVIGATION_TREE",
    "FEATURE_INVENTORY",
  ].map(f => `user-guide/${f}.md`),
  "requirements/Learning-Lab-Requirements": ["requirements/REQUIREMENTS.md"],
  "knowledge-base/Learning-Lab-Knowledge-Base": [
    "knowledge-base/README.md",
    "knowledge-base/COURSE-CATALOGUE.md",
    "knowledge-base/QUESTION-BANK.md",
  ],
  "security-audit/Learning-Lab-Security-Audit": [
    "01-EXECUTIVE-SUMMARY",
    "02-SECURITY-AUDIT",
    "03-REMEDIATION-REPORT",
    "04-VERIFICATION-REPORT",
  ].map(f => `security-audit/${f}.md`),
  "review/Learning-Lab-Review-Pack": [
    "review/OWNER-CHECKLIST.md",
    "review/STATEMENTS-TO-CHECK.md",
    "review/REVIEW-INVENTORY.md",
  ],
  "pilot/Learning-Lab-Trial-Plan": ["pilot/TRIAL-PLAN.md"],
};
const CSS = `body{font:10.5pt/1.5 "Segoe UI",Inter,Arial,sans-serif;color:#252A2B}h1{color:#245C48;font-size:22pt;break-before:page}h1:first-child{break-before:auto}h2{color:#245C48;font-size:15pt;margin-top:22pt}h3{font-size:12pt}h1,h2,h3{break-after:avoid}table{border-collapse:collapse;width:100%;font-size:9pt}th,td{border:1px solid #E4E7E2;padding:4pt 6pt;text-align:left;vertical-align:top;overflow-wrap:break-word}td:first-child{min-width:13mm}thead:not(:has(th:not(:empty))){display:none}.contains-task-list{list-style:none;padding-left:0}th{background:#DCE9DF}tr,img{break-inside:avoid}img{max-width:100%;max-height:88mm;border:1px solid #E4E7E2}pre{background:#F0F1ED;padding:8pt;font-size:8pt;white-space:pre-wrap;line-height:1.35}code{font-family:Consolas,monospace}blockquote{margin:0;padding:4pt 12pt;background:#DCE9DF}a{color:#245C48}`;
const tmp = mkdtempSync(join(tmpdir(), "lab-docs-")),
  b = await chromium.launch();
await Promise.all(
  Object.entries(PDFS).map(async ([name, files], i) => {
    const html = files
        .map(f => {
          const at = new URL(f, DOCS),
            text = read(at)
              .replace(/<!--[^]*?-->/g, "")
              .replace(
                /```mermaid\n[^]*?```\n?/g,
                "*This diagram shows in the online version. The text says the same.*\n",
              );
          // Links between files don't work inside a PDF, so only web addresses stay links
          return renderToStaticMarkup(
            createElement(
              Markdown,
              {
                remarkPlugins: [remarkGfm],
                urlTransform: (u, key) => (key === "src" ? new URL(u, at).href : u),
                components: {
                  a: ({ href, children }) =>
                    /^https?:/.test(href ?? "")
                      ? createElement("a", { href }, children)
                      : createElement("span", null, children),
                },
              },
              text,
            ),
          );
        })
        .join("\n"),
      file = join(tmp, `${i}.html`),
      p = await b.newPage();
    writeFileSync(
      file,
      `<!doctype html><meta charset="utf-8"><title>${name.split("/")[1].replaceAll("-", " ")}</title><style>${CSS}</style>${html}`,
    );
    await p.goto(pathToFileURL(file).href, { waitUntil: "load" });
    const broken = await p.evaluate(() => [...document.images].filter(x => !x.naturalWidth).map(x => x.src));
    if (broken.length) throw new Error(`Pictures missing in ${name}: ${broken.join(", ")}`);
    await p.pdf({
      path: new URL(`${name}.pdf`, DOCS).pathname.replace(/^\/(\w:)/, "$1").replaceAll("%20", " "),
      format: "A4",
      printBackground: true,
      margin: { top: "18mm", bottom: "18mm", left: "16mm", right: "16mm" },
      displayHeaderFooter: true,
      headerTemplate: "<span></span>",
      footerTemplate:
        '<div style="font:8px sans-serif;color:#66716E;width:100%;text-align:center"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
    });
  }),
);
await b.close();
rmSync(tmp, { recursive: true, force: true });
console.log(`${Object.keys(PDFS).length} PDFs and 2 generated pages written`);
