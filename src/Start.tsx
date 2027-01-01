import { useState } from "react";
import { Link } from "react-router";
import { EMPTY, stats } from "./model.ts";
import { useData, useStore } from "./store.ts";
import { remember, remembered } from "./remembered.ts";
import { Tick } from "./ui.tsx";

/** First steps on the dashboard. Ticks come from the library; the plan and the backup are remembered by this browser. */
export function GetStarted() {
  const { courses, progress } = useData(),
    user = useStore().user?.id,
    [hidden, hide] = useState(() => remembered(user, "no-start")),
    [said, say] = useState(false);
  const empty = !courses.length,
    all = courses.map(c => ({ c, s: stats(c, progress[c.id] ?? EMPTY) })),
    first = all.find(x => x.s.started && x.s.next) ?? all.find(x => x.s.next);
  if (hidden && !empty)
    return (
      said && (
        <p className="soft" role="status">
          Get started is hidden. You can bring it back in Settings.
        </p>
      )
    );
  const steps = [
    { name: "Add a course", done: !empty, to: "/add" },
    {
      name: "Finish a first lesson",
      done: all.some(x => x.s.done > 0),
      to: first ? `/c/${first.c.id}/l/${first.s.next!.id}` : "/library",
    },
    { name: "Plan study time", done: remembered(user, "plan"), to: "/plan" },
    { name: "Download a backup", done: remembered(user, "backup"), to: "/settings" },
  ];
  return (
    <section aria-labelledby="start">
      <header className="group">
        <h2 id="start">Get started</h2>
        {!empty && (
          <button
            className="bare"
            onClick={() => {
              remember(user, "no-start");
              hide(true);
              say(true);
              document.getElementById("main")?.focus({ preventScroll: true });
            }}
          >
            Hide<span className="sr"> Get started</span>
          </button>
        )}
      </header>
      <ol className="lines panel">
        {steps.map(x => (
          <li key={x.name} className="line">
            <span className="step">
              <Tick on={x.done} />
              {x.done || empty ? <span>{x.name}</span> : <Link to={x.to}>{x.name}</Link>}
            </span>
            {x.done && <span className="soft">Done</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}
