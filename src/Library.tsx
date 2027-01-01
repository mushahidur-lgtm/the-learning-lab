import { useRef } from "react";
import { Link, useSearchParams } from "react-router";
import { filterCourses, type Sort } from "./model.ts";
import { useData } from "./store.ts";
import { SubcategoryOptions } from "./forms.tsx";
import { Book } from "./Book.tsx";
import { Desk } from "./Mascot.tsx";
import { PIP } from "./pip.ts";
import { Icon, PageHead } from "./ui.tsx";
import { useTitle } from "./App.tsx";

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

  if (!courses.length)
    return (
      <div className="page">
        <Desk title="Library" says={PIP.noCourses}>
          <Link className="btn" to={sub ? `/add?group=${sub}` : "/add"}>
            Add a course
          </Link>
        </Desk>
      </div>
    );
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
        {"Each band on a book is a part of its exam, as thick as it counts. Bands turn gold as you finish lessons."}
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
            <ul className="shelf">
              {list.map(c => (
                <Book key={c.id} course={c} when note={sort === "library" ? undefined : c.subcategory} />
              ))}
            </ul>
          </section>
        ))}
    </div>
  );
}
