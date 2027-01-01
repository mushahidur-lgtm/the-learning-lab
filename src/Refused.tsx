import { useState } from "react";
import { discard, type Refused } from "./store.ts";
import { Confirm, copyText, Field, useAction } from "./forms.tsx";
import { Icon } from "./ui.tsx";

/** Changes the database refused. A text stays here until the owner discards it. */
export function RefusedChanges({ list }: { list: Refused[] }) {
  const plain = list.filter(r => r.text === undefined),
    why = [...new Set(plain.map(r => r.why))];
  return (
    <>
      {plain.length > 0 && (
        <p className="alert" role="alert">
          {plain.length === 1 ? "One change couldn't be saved" : `${plain.length} changes couldn't be saved`}, because{" "}
          {why.join(", or ")}.{" "}
          <button className="btn two" onClick={() => discard(...plain.map(r => r.id))}>
            Close
          </button>
        </p>
      )}
      {list
        .filter(r => r.text !== undefined)
        .map(r => (
          <RefusedText key={r.id} r={r} />
        ))}
    </>
  );
}
function RefusedText({ r }: { r: Refused }) {
  const act = useAction(),
    [copied, setCopied] = useState(false);
  return (
    <section className="alert" aria-label="Text that couldn't be saved">
      <p role="alert">
        Your note{r.what && ` on ${r.what}`} couldn't be saved, because {r.why}.{" "}
        {r.loose
          ? "This browser can't keep it either, so copy it before you leave this page."
          : "The text is kept in this browser until you discard it."}
      </p>
      <div className="buttons">
        <button
          className="btn"
          onClick={() =>
            act.run(async () => {
              setCopied(false);
              await copyText(r.text!);
              setCopied(true);
            })
          }
        >
          Copy
        </button>
        <Confirm label="Discard" yes="Discard" sure="Discard this text for good?" onYes={() => discard(r.id)} />
      </div>
      {act.error}
      {copied && <p role="status">Copied.</p>}
      <details className="more">
        <summary>
          <Icon name="right" />
          <span>See the text</span>
        </summary>
        <Field label="Text that couldn't be saved" area={8} readOnly value={r.text!} onChange={() => {}} />
      </details>
    </section>
  );
}
