import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { moduleDone, share, weightText, type Course, type CourseProgress, stats } from "./model.ts";

const PATHS = {
  again: "M5 12a7 7 0 1 1 2 4.9M5 20v-4h4",
  down: "M6 9l6 6 6-6",
  up: "M6 15l6-6 6 6",
  right: "M9 6l6 6-6 6",
  left: "M15 6l-6 6 6 6",
  check: "M5 12.5l4.5 4.5L19 7.5",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6L6 18",
  collapse: "M4 5h16v14H4zM9.5 5v14M16 10l-2 2 2 2",
  expand: "M4 5h16v14H4zM9.5 5v14M14 10l2 2-2 2",
  home: "M4 11l8-7 8 7v9h-5.5v-6h-5v6H4z",
  library: "M5 4h4v16H5zM9 4h4v16H9zM13.5 5.5l3.5-1 3.5 14.5-3.5 1z",
  path: "M8 6a2 2 0 11-4 0 2 2 0 014 0zM20 18a2 2 0 11-4 0 2 2 0 014 0zM6 8v6a4 4 0 004 4h6",
  talk: "M4 5h16v11h-9l-4 4v-4H4zM8 9h8M8 12h5",
  settings: "M4 7h8M18 7h2M4 17h2M12 17h8M18 7a3 3 0 11-6 0 3 3 0 016 0zM12 17a3 3 0 11-6 0 3 3 0 016 0z",
  help: "M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.500 9.500a2.500 2.500 0 113.500 2.300c-.7.3-1 .8-1 1.700M12 16.500v.2",
  search: "M18 11a7 7 0 11-14 0 7 7 0 0114 0zM16 16l4.5 4.5",
  plus: "M12 5v14M5 12h14",
  out: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  list: "M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1",
  award: "M17 9A5 5 0 117 9a5 5 0 0110 0zM9 13.5L7.5 21l4.5-2.5 4.5 2.5-1.5-7.5",
  edit: "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3",
  tip: "M9 18h6M10 21h4M8.5 14a6 6 0 117 0c-.5.5-.5 1-.5 1.5H9c0-.5 0-1-.5-1.5z",
  warning: "M12 4l9 16H3zM12 10v4.5M12 17.300v.2",
  example: "M5 5h14v14H5zM9 10h6M9 14h4",
  important: "M6 21V4h11l-2 4 2 4H6",
};
export const Icon = ({ name }: { name: keyof typeof PATHS }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);

/** Whether a lesson is done. Decorative: the words beside it, or `label`, say the same. */
export const Tick = ({ on, now }: { on: boolean; now?: boolean }) => (
  <span className={on ? "tick on" : now ? "tick now" : "tick"} aria-hidden="true">
    {on && <Icon name="check" />}
  </span>
);

/** Heading of a page: title, a short line under it, and what can be done here. */
export const PageHead = ({ title, children, acts }: { title: ReactNode; children?: ReactNode; acts?: ReactNode }) => (
  <header className="phead">
    <div>
      <h1>{title}</h1>
      {children && <p className="lede">{children}</p>}
    </div>
    {acts && <div className="buttons">{acts}</div>}
  </header>
);

/** Thin bar for lists: one segment per module, as wide as its exam weight. */
export function WeightRule({ course, progress }: { course: Course; progress: CourseProgress }) {
  if (!course.modules.length) return <span className="soft">No modules yet</span>;
  const s = stats(course, progress);
  return (
    <span
      className="wrule"
      role="img"
      aria-label={[
        `${s.done} of ${s.total} lessons done`,
        ...course.modules.map(
          m =>
            `${m.title}, ${m.weight ? `${weightText(m.weight)}, ` : ""}${moduleDone(m, progress)} of ${m.lessons.length}`,
        ),
      ].join(". ")}
    >
      {course.modules.map(m => (
        <i
          key={m.id}
          className={s.started && s.next && m.lessons.includes(s.next) ? "now" : undefined}
          style={{ flexGrow: share(m) }}
        >
          <b style={{ width: `${(moduleDone(m, progress) / (m.lessons.length || 1)) * 100}%` }} />
        </i>
      ))}
    </span>
  );
}

/** Large version for the course page: each domain labelled with its weight. */
export function WeightChart({ course, progress, to }: { course: Course; progress: CourseProgress; to?: string }) {
  const s = stats(course, progress),
    max = Math.max(...course.modules.map(share));
  return (
    <ol className="wchart">
      {course.modules.map(m => {
        const d = moduleDone(m, progress),
          now = s.started && s.next && m.lessons.includes(s.next);
        return (
          <li
            key={m.id}
            className={now ? "now" : undefined}
            style={{ flexGrow: share(m), "--w": share(m) / max } as React.CSSProperties}
          >
            <Link
              to={to ?? `#${m.id}`}
              onClick={e => {
                if (!to) {
                  e.preventDefault();
                  jump(m.id);
                }
              }}
            >
              <span className="track">
                <b style={{ width: `${(d / (m.lessons.length || 1)) * 100}%` }} />
              </span>
              {m.weight && <strong>{weightText(m.weight)}</strong>}
              <span className="name">{m.title}</span>
              <span className="sr">
                , {d} of {m.lessons.length} lessons done
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export function jump(id: string) {
  const el = document.getElementById(id);
  el?.scrollIntoView();
  el?.focus({ preventScroll: true });
}

export function useMedia(q: string) {
  const [on, set] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const m = matchMedia(q),
      f = () => set(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, [q]);
  return on;
}

/** A drawer is a history entry, so the Back button closes it. Links inside must use `replace`. */
export function useDrawer(name: string) {
  const { state, search } = useLocation(),
    go = useNavigate();
  const show = () => go({ search }, { state: { drawer: name } });
  const close = useCallback(() => go(-1), [go]);
  return [(state as { drawer?: string } | null)?.drawer === name, show, close] as const;
}

/** Native modal dialog: traps focus, closes on Escape, returns focus to its opener. */
export function Drawer({
  open,
  onClose,
  label,
  side = "left",
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  side?: "left" | "bottom";
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    wanted = useRef(open);
  wanted.current = open;
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`drawer ${side}`}
      aria-label={label}
      onClose={() => {
        if (wanted.current) onClose();
      }}
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer-in">
        <button className="bare" onClick={onClose}>
          <Icon name="close" />
          Close
        </button>
        {open && children}
      </div>
    </dialog>
  );
}
