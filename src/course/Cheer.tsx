/** What Pip does when something is finished: a moment in the corner for a lesson or a module, and a celebration for a course. */
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigationType } from "react-router";
import type { Course } from "../model.ts";
import { useStore } from "../store.ts";
import { cloth } from "../Book.tsx";
import { Mascot, Sparks, usePip } from "../Mascot.tsx";
import { PIP } from "../pip.ts";
import { remember, remembered } from "../remembered.ts";

/** Travels with the step to the next page */
export type Finished = { lesson: number; module: boolean; course: boolean };

export function Cheer({ course }: { course: Course }) {
  const { state, key } = useLocation(),
    mode = usePip(),
    now = (state as { cheer?: Finished } | null)?.cheer;
  // Only on the way forward: a reload or the Back button finishes nothing
  if (useNavigationType() !== "PUSH" || !now || mode === "hidden") return null;
  return now.course ? <Party key={key} course={course} /> : <Peek key={key} now={now} />;
}

function Peek({ now }: { now: Finished }) {
  const [gone, go] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => go(true), now.module ? 3200 : 2200);
    return () => clearTimeout(t);
  }, [now.module]);
  if (gone) return null;
  return (
    <div className={now.module ? "peek big" : "peek"}>
      <p role="status">
        {now.module ? PIP.module : `Lesson ${now.lesson} done. ${PIP.lesson[now.lesson % PIP.lesson.length]}`}
      </p>
      <span>
        <Mascot mood="celebrate" width={now.module ? 190 : 120} move={now.module ? "cheer" : "hop"} />
        {now.module && <Sparks count={10} />}
      </span>
    </div>
  );
}

function Party({ course }: { course: Course }) {
  const user = useStore().user?.id,
    { tree } = useStore().data!,
    box = useRef<HTMLDialogElement>(null),
    [open, setOpen] = useState(() => !remembered(user, `finished-${course.id}`));
  useEffect(() => {
    if (open) box.current?.showModal();
    remember(user, `finished-${course.id}`);
  }, [open, user, course.id]);
  if (!open) return null;
  const total = course.modules.reduce((n, m) => n + m.lessons.length, 0),
    close = () => {
      setOpen(false);
      document.getElementById("main")?.focus({ preventScroll: true });
    };
  return (
    <dialog
      ref={box}
      className="party"
      aria-labelledby="party"
      onClose={close}
      onClick={e => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div>
        <h2 id="party">You finished {course.code}</h2>
        <p>{PIP.course(total)}</p>
        <div className="buttons">
          <button className="btn" onClick={close}>
            Close
          </button>
          {course.entry && (
            <Link className="btn two" to={`/c/${course.id}/practice`} onClick={close}>
              Go to {(course.entryLabel ?? "practice").toLowerCase()}
            </Link>
          )}
        </div>
        <span>
          <Mascot mood="celebrate" width={300} move="cheer" />
          <Sparks count={22} />
        </span>
        <div className="gilt" style={{ borderColor: cloth(tree, course.categoryId) }} />
      </div>
    </dialog>
  );
}
