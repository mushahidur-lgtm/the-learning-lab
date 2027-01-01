import { useState } from "react";
import { Icon } from "./ui.tsx";
import { PIP } from "./pip.ts";
import { parseQuiz, type Question } from "./model.ts";

/** A ```quiz block in a lesson. Answers aren't scored or saved: scored practice belongs in an interactive course. */
export const Quiz = ({ text }: { text: string }) => (
  <div className="quiz">
    {parseQuiz(text).map((q, i) => (
      <Ask key={i} q={q} cheer={PIP.wrong[i % PIP.wrong.length]} />
    ))}
  </div>
);

function Ask({ q, cheer }: { q: Question; cheer: string }) {
  const [pick, setPick] = useState<number>();
  const right = pick !== undefined && q.options[pick].right;
  return (
    <div role="group" aria-label={q.text}>
      <p>
        <b>{q.text}</b>
      </p>
      {q.options.map((o, i) => (
        <button
          key={i}
          type="button"
          className={pick !== undefined && o.right ? "opt right" : i === pick ? "opt picked" : "opt"}
          aria-pressed={i === pick}
          onClick={() => setPick(i)}
        >
          <span>{o.text}</span>
          {pick !== undefined &&
            (o.right ? (
              <span className="verdict">
                <Icon name="check" />
                Correct
              </span>
            ) : (
              i === pick && (
                <span className="verdict">
                  <Icon name="close" />
                  Your answer
                </span>
              )
            ))}
        </button>
      ))}
      <p role="status">
        {pick !== undefined && (
          <>
            <b>{right ? "Right." : "Not quite."}</b> {q.why}
            {!right && <span className="cheer">{cheer}</span>}
          </>
        )}
      </p>
    </div>
  );
}
