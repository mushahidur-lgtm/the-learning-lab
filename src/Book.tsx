import { Link } from "react-router";
import { EMPTY, share, stats, studied, type Category, type Course } from "./model.ts";
import { useData } from "./store.ts";
import { Spark } from "./ui.tsx";

/** Every category has a cloth of its own, in the order of the library. */
export const cloth = (tree: Category[], categoryId: string) =>
  `var(--book-${
    (Math.max(
      0,
      tree.flatMap(t => t.children).findIndex(s => s.id === categoryId),
    ) %
      6) +
    1
  })`;

/** A small spine in a category's colour, beside its name or its courses. Decoration: the name says the same. */
export function Cloth({ of }: { of: string }) {
  const { tree } = useData();
  return <i className="cloth" style={{ background: cloth(tree, of) }} aria-hidden="true" />;
}

/** A course as a book. Its bands are the exam's domains, as thick as their weight, and fill with gold as lessons are finished. */
export function Book({ course: c, note, when }: { course: Course; note?: string; when?: boolean }) {
  const { tree, progress } = useData(),
    p = progress[c.id] ?? EMPTY,
    s = stats(c, p),
    whole = s.status === "Completed";
  const style = {
    "--cloth": cloth(tree, c.categoryId),
    // Thicker with more lessons. The height only varies, so that a shelf looks like a shelf
    "--thick": `${Math.min(190, 138 + s.total * 1.15)}px`,
    "--tall": `${254 + ([...c.id].reduce((n, x) => n + x.charCodeAt(0), 0) % 5) * 9}px`,
  } as React.CSSProperties;
  return (
    <li style={style}>
      <Link className="book" to={`/c/${c.id}`}>
        <b className="code">
          {c.code}
          {whole && <Spark />}
        </b>{" "}
        <span className="name">{c.title}</span>
        {note && <span className="note">{note}</span>}
        <span className="bands" aria-hidden="true">
          {c.modules.map(m => (
            <i key={m.id} style={{ flexGrow: share(m) }}>
              <b
                style={
                  {
                    "--full": `${(m.lessons.filter(l => p.done[l.id]).length / (m.lessons.length || 1)) * 100}%`,
                  } as React.CSSProperties
                }
              />
            </i>
          ))}
        </span>{" "}
        <span className="n">
          {whole ? "Finished" : s.started ? `${s.done} of ${s.total}` : s.status}
          {when && s.started && p.last && <span className="when">Last studied {studied(p.last)}</span>}
        </span>
      </Link>
    </li>
  );
}
