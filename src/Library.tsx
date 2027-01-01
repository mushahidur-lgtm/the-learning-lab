import { useRef } from "react";
import { Link, useSearchParams } from "react-router";
import { EMPTY, filterCourses, stats, studied, type Course, type CourseProgress, type Sort } from "./model.ts";
import { useData } from "./store.ts";
import { SubcategoryOptions } from "./forms.tsx";
import { Icon, PageHead, WeightRule } from "./ui.tsx";
import { useTitle } from "./App.tsx";

/** Status in words, with a mark for a finished course. */
export function Status({ course, p }: { course: Course; p: CourseProgress }) {
  const s = stats(course, p);
  return (
    <span className={s.started ? "status" : "status soft"}>
      {s.status === "Completed" && (
        <span className="medal">
          <Icon name="award" />
        </span>
      )}
      <span>
        {s.status}
        {s.done > 0 && `, ${s.done} of ${s.total}`}
        {s.started && p.last && <span className="soft when">Last studied {studied(p.last)}</span>}
      </span>
    </span>
  );
}

export const CourseRow = ({ course: c, p, note }: { course: Course; p: CourseProgress; note?: string }) => (
  <li>
    <Link className="row" to={`/c/${c.id}`}>
      <span className="code">{c.code}</span>
      <span className="ttl">
        <b>{c.title}</b>
        <span className="soft">{note ?? c.description}</span>
      </span>
      <WeightRule course={c} progress={p} />
      <Status course={c} p={p} />
    </Link>
  </li>
);

export function Library() {
  useTitle("Course Library");
  const { courses, progress, tree } = useData();
  // Kept in the address, so Back returns to the same view
  const [params, setParams] = useSearchParams(),
    search = useRef<HTMLInputElement>(null);
  const q = params.get("q") ?? "",
    sub = params.get("group") ?? "",
    by = params.get("sort");
  const sort: Sort = by === "recent" || by === "progress" ? by : "library";
  const set = (change: Record<string, string>) =>
    setParams(
      old => {
        for (const [k, v] of Object.entries(change))
          if (v) old.set(k, v);
          else old.delete(k);
        return old;
      },
      { replace: true },
    );
  const found = filterCourses(courses, progress, q, sub, sort);
  const count = (n: number) => `${n} ${n === 1 ? "course" : "courses"}`;
  // Sorting ranks courses against each other, so groups only make sense in library order
  const groups =
    sort === "library"
      ? tree
          .flatMap(t =>
            t.children.map(
              s =>
                [
                  s.id,
                  <>
                    <span className="soft">{t.title} /</span> {s.title}
                  </>,
                  found.filter(c => c.categoryId === s.id),
                ] as const,
            ),
          )
          .filter(g => g[2].length)
      : [["", "All courses", found] as const];

  return (
    <div className="page">
      <PageHead
        title="Library"
        acts={
          <>
            <Link className="btn two" to="/organise">
              Organise library
            </Link>
            <Link className="btn two" to={sub ? `/add?group=${sub}` : "/add"}>
              <Icon name="plus" />
              Add course
            </Link>
          </>
        }
      >
        {courses.length > 0 &&
          "Each bar is one exam, split by how much each domain counts. It fills as you finish lessons."}
      </PageHead>
      {courses.length > 0 && (
        <div className="tools">
          <label className="field grow search">
            <span>Search</span>
            <Icon name="search" />
            <input
              ref={search}
              type="search"
              value={q}
              onChange={e => set({ q: e.target.value })}
              placeholder="Course code or title"
            />
          </label>
          <label className="field">
            <span>Category</span>
            <select value={sub} onChange={e => set({ group: e.target.value })}>
              <option value="">All categories</option>
              <SubcategoryOptions tree={tree} />
            </select>
          </label>
          <label className="field">
            <span>Sort by</span>
            <select value={sort} onChange={e => set({ sort: e.target.value === "library" ? "" : e.target.value })}>
              <option value="library">Library order</option>
              <option value="recent">Last studied</option>
              <option value="progress">Progress</option>
            </select>
          </label>
        </div>
      )}
      <p className="sr" role="status">
        {count(found.length)}
      </p>
      {courses.length === 0 && (
        <p className="lede">Your library is empty. Add your first course, and it is listed here.</p>
      )}
      {courses.length > 0 && found.length === 0 && (
        <p className="lede">
          No course matches.{" "}
          <button
            className="btn two"
            onClick={() => {
              set({ q: "", group: "" });
              search.current?.focus();
            }}
          >
            Clear search and filter
          </button>
        </p>
      )}
      {found.length > 0 &&
        groups.map(([id, name, list]) => (
          <section key={id}>
            <header className="group">
              <h2>{name}</h2>
              <span className="soft">{count(list.length)}</span>
            </header>
            <ul className="rows panel">
              {list.map(c => (
                <CourseRow
                  key={c.id}
                  course={c}
                  p={progress[c.id] ?? EMPTY}
                  note={sort === "library" ? undefined : `${c.category} / ${c.subcategory}. ${c.description}`}
                />
              ))}
            </ul>
          </section>
        ))}
    </div>
  );
}
