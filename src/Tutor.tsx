import { useState } from "react";
import { Link } from "react-router";
import skill from "../.claude/skills/socratic-tutor/SKILL.md?raw";
import { weightText, type Course, type Module } from "./model.ts";
import { useData } from "./store.ts";
import { copyText, Field, Pick, submit, useAction } from "./forms.tsx";
import { Desk } from "./Mascot.tsx";
import { PIP } from "./pip.ts";
import { Icon, PageHead } from "./ui.tsx";
import { useTitle } from "./App.tsx";

/** The skill without its header, then the course's outline. Lesson text, progress and practice stay here. */
const instructions = (c: Course, part?: Module) => `${skill.replace(/^---\r?\n[^]*?\n---\s*/, "").trim()}

---

Teach me ${c.code}, ${c.title}${part ? `. Only this part: ${part.title}` : ""}. I want the full tutoring session, so start with the diagnostic.
${c.source?.url ? `The outline comes from: ${c.source.label}, ${c.source.url}\n` : ""}
${(part ? [part] : c.modules).map(m => `## ${m.title}${m.weight ? `, ${weightText(m.weight)} of the exam` : ""}\n${m.lessons.map(l => `- ${l.title}`).join("\n")}`).join("\n\n")}
`;

export function Tutor() {
  useTitle("Tutor");
  const { courses, progress } = useData(),
    act = useAction(),
    [id, setId] = useState(""),
    [mod, setMod] = useState(""),
    [copied, setCopied] = useState("");
  const able = courses.filter(c => c.modules.length),
    latest = [...able].sort((a, b) => (progress[b.id]?.last ?? 0) - (progress[a.id]?.last ?? 0))[0];
  const course = able.find(c => c.id === id) ?? latest,
    part = course?.modules.find(m => m.id === mod);
  if (!course)
    return (
      <div className="page">
        <Desk title="Tutor" says={PIP.noTutor}>
          <Link className="btn" to="/add">
            Add a course
          </Link>
        </Desk>
      </div>
    );
  const text = instructions(course, part);
  const copy = () =>
    act.run(async () => {
      setCopied("");
      await copyText(text);
      setCopied(text);
    });
  return (
    <div className="page">
      <PageHead title="Tutor">
        Claude asks you questions, one at a time, until you know the topic. This site has no AI in it, so the session
        runs in Claude, with your own account.
      </PageHead>
      <form className="form" onSubmit={submit(copy)}>
        <Pick
          label="Course"
          value={course.id}
          onChange={v => {
            setId(v);
            setMod("");
          }}
        >
          {able.map(c => (
            <option key={c.id} value={c.id}>
              {c.code}, {c.title}
            </option>
          ))}
        </Pick>
        <Pick label="Part" value={part?.id ?? ""} onChange={setMod}>
          <option value="">Whole course</option>
          {course.modules.map(m => (
            <option key={m.id} value={m.id}>
              {m.title}
            </option>
          ))}
        </Pick>
        <div className="buttons">
          <button className="btn" disabled={act.busy}>
            Copy instructions
          </button>
          <a className="btn two" href="https://claude.ai/new" target="_blank" rel="noreferrer">
            Open Claude
          </a>
        </div>
        {act.error}
        <p role="status">{copied === text && "Copied. Open Claude, paste it and send."}</p>
      </form>
      <p className="soft">
        It holds the tutor's rules and the course outline. Your progress isn't in it, and what you do in Claude doesn't
        change it. To go on another day, type "save state" in Claude, keep the answer, and paste it after "resume from:"
        next time.
      </p>
      <details className="more">
        <summary>
          <Icon name="right" />
          <span>See the text</span>
        </summary>
        <Field label="Instructions" area={14} value={text} onChange={() => {}} />
      </details>
    </div>
  );
}
