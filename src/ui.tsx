import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { moduleDone, share, weightText, type Course, type CourseProgress, stats } from "./model.ts";

const PATHS = {
  down: "M5 9l7 7 7-7", up: "M5 15l7-7 7 7", right: "M9 5l7 7-7 7", check: "M5 12.5l4.5 4.5L19 7.5",
  mark: "M7 4h10v16l-5-4-5 4z", marked: "M7 4h10v16l-5-4-5 4zM8 5v13M10 5v11M12 5v10M14 5v11M16 5v13",
  menu: "M4 7h16M4 12h16M4 17h16", close: "M6 6l12 12M18 6L6 18", collapse: "M14 6l-6 6 6 6M19 4v16", expand: "M10 6l6 6-6 6M5 4v16",
};
export const Icon = ({ name }: { name: keyof typeof PATHS }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>
);

/** Thin bar for lists: one segment per module, as wide as its exam weight. */
export function WeightRule({ course, progress }: { course: Course; progress: CourseProgress }) {
  if (!course.modules.length) return <span className="soft">No modules yet</span>;
  const s = stats(course, progress);
  return (
    <span className="wrule" role="img" aria-label={[`${s.done} of ${s.total} lessons done`, ...course.modules.map(m => `${m.title}, ${m.weight ? `${weightText(m.weight)}, ` : ""}${moduleDone(m, progress)} of ${m.lessons.length}`)].join(". ")}>
      {course.modules.map(m => (
        <i key={m.id} className={s.started && s.next && m.lessons.includes(s.next) ? "now" : undefined} style={{ flexGrow: share(m) }}>
          <b style={{ width: `${(moduleDone(m, progress) / (m.lessons.length || 1)) * 100}%` }} />
        </i>
      ))}
    </span>
  );
}

/** Large version for the course page: each domain labelled with its weight. */
export function WeightChart({ course, progress, to }: { course: Course; progress: CourseProgress; to?: string }) {
  const s = stats(course, progress), max = Math.max(...course.modules.map(share));
  return (
    <ol className="wchart">
      {course.modules.map(m => {
        const d = moduleDone(m, progress), now = s.started && s.next && m.lessons.includes(s.next);
        return (
          <li key={m.id} className={now ? "now" : undefined} style={{ flexGrow: share(m), "--w": share(m) / max } as React.CSSProperties}>
            <Link to={to ?? `#${m.id}`} onClick={e => { if (!to) { e.preventDefault(); jump(m.id); } }}>
              <span className="track"><b style={{ width: `${(d / (m.lessons.length || 1)) * 100}%` }} /></span>
              {m.weight && <strong>{weightText(m.weight)}</strong>}
              <span className="name">{m.title}</span>
              <span className="sr">, {d} of {m.lessons.length} lessons done</span>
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
    const m = matchMedia(q), f = () => set(m.matches);
    f(); m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, [q]);
  return on;
}

/** A drawer is a history entry, so the Back button closes it. Links inside must use `replace`. */
export function useDrawer(name: string) {
  const { state, search } = useLocation(), go = useNavigate();
  const show = () => go({ search }, { state: { drawer: name } });
  const close = useCallback(() => go(-1), [go]);
  return [(state as { drawer?: string } | null)?.drawer === name, show, close] as const;
}

/** Native modal dialog: traps focus, closes on Escape, returns focus to its opener. */
export function Drawer({ open, onClose, label, side = "left", children }: { open: boolean; onClose: () => void; label: string; side?: "left" | "bottom"; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null), wanted = useRef(open);
  wanted.current = open;
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className={`drawer ${side}`} aria-label={label} onClose={() => { if (wanted.current) onClose(); }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="drawer-in">
        <button className="bare" onClick={onClose}><Icon name="close" />Close</button>
        {open && children}
      </div>
    </dialog>
  );
}
