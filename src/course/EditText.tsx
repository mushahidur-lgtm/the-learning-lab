/** Editing the text of a lesson or study guide. */
import { useEffect, useRef, useState } from "react";
import { type Course } from "../model.ts";
import { bothNotes } from "../sync.ts";
import { saveText } from "../store.ts";
import { Confirm, Field, submit, useAction } from "../forms.tsx";

/** Writes Markdown back into the course's files. The draft survives leaving the page. */
export function EditText({
  course,
  path,
  text,
  onDone,
  after,
}: {
  course: Course;
  path: string;
  text?: string;
  onDone: () => void;
  after?: () => Promise<unknown>;
}) {
  const key = `learning-lab-draft:${course.uuid}:${path}`,
    act = useAction(),
    box = useRef<HTMLDivElement>(null),
    told = useRef<HTMLParagraphElement>(null);
  const [draft] = useState(() => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  });
  /** The text this edit started from: none yet, or null when a kept draft doesn't say */
  const [base, setBase] = useState<string | undefined | null>(() => {
    if (draft === null) return text;
    try {
      const [b] = JSON.parse(localStorage.getItem(key + ":start")!);
      return b ?? undefined;
    } catch {
      return null;
    }
  });
  const [v, setV] = useState(draft ?? text ?? ""),
    [clash, setClash] = useState<{ other: string | undefined }>(),
    [both, setBoth] = useState(false);
  const keep = (s: string, from: typeof base) => {
    try {
      if (from !== null) localStorage.setItem(key + ":start", JSON.stringify([from]));
      localStorage.setItem(key, s);
    } catch {
      /* no draft kept */
    }
  };
  const type = (s: string) => {
    setV(s);
    keep(s, base);
  };
  const close = () => {
    try {
      localStorage.removeItem(key);
      localStorage.removeItem(key + ":start");
    } catch {
      /* none kept */
    }
    onDone();
  };
  const send = (over: typeof base) =>
    act.run(async () => {
      const found = await saveText(course.uuid, path, v, over);
      setClash(found);
      setBoth(false);
      if (found) return;
      setBase(v);
      keep(v, v); // stored now, so if the next step fails, trying again isn't a clash
      await after?.();
      close();
    });
  useEffect(() => {
    if (clash) told.current?.focus();
  }, [clash]); // it is above the button that was pressed
  const combine = () => {
    const s = bothNotes(clash!.other!, v);
    setBase(clash!.other);
    setV(s);
    keep(s, clash!.other);
    setClash(undefined);
    setBoth(true);
    box.current?.querySelector("textarea")?.focus();
  };
  return (
    <form className="form wide" onSubmit={submit(() => send(clash ? clash.other : base))}>
      {draft !== null && draft !== text && !clash && !both && (
        <p role="status">This is your unsaved draft. Cancel brings back the saved text.</p>
      )}
      {both && <p role="status">Both texts are in the box. Change them into the text you want, then save it.</p>}
      {clash && (
        <>
          <p ref={told} tabIndex={-1} className="notice" role="alert">
            {clash.other === undefined
              ? "This text was taken away somewhere else since you started. Nothing is saved yet."
              : "This text was changed somewhere else since you started. Nothing is saved yet. Both versions are below."}
          </p>
          {clash.other !== undefined && (
            <Field label="The other version" value={clash.other} onChange={() => {}} area={12} readOnly />
          )}
        </>
      )}
      <div className="field" ref={box}>
        <Field
          label={clash ? "Your version, in Markdown" : "Text, in Markdown"}
          value={v}
          onChange={type}
          area={clash ? 12 : 18}
          readOnly={act.busy}
          hint="## makes a heading, > a highlighted rule, > [!TIP], [!WARNING], [!EXAMPLE] or [!IMPORTANT] a labelled note. A code block marked quiz makes a quiz: a question, lines starting - [x] or - [ ], then > and the reason."
        />
      </div>
      {act.error}
      {clash ? (
        <div className="buttons">
          <button className="btn" disabled={act.busy}>
            Keep my version
          </button>
          {clash.other !== undefined && (
            <button type="button" className="btn two" disabled={act.busy} onClick={combine}>
              Combine them
            </button>
          )}
          <Confirm
            label={clash.other === undefined ? "Drop my version" : "Keep the other version"}
            yes="Drop mine"
            sure="Drop what you wrote here?"
            disabled={act.busy}
            onYes={close}
          />
        </div>
      ) : (
        <div className="buttons">
          <button className="btn" disabled={act.busy}>
            Save text
          </button>
          <button type="button" className="btn two" disabled={act.busy} onClick={close}>
            Cancel
          </button>
        </div>
      )}
    </form>
  );
}
