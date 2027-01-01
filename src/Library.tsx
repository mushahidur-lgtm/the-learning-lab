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
  // Sorting ranks courses against each other, so shelves by category only make sense in library order
  const groups =
    sort === "library"
      ? tree
          .map(t => ({
            id: t.id,
            title: t.title,
            shelves: t.children
              .map(s => ({ id: s.id, title: s.title, list: found.filter(c => c.categoryId === s.id) }))
              .filter(s => s.list.length),
          }))
          .filter(g => g.shelves.length)
      : [{ id: "", title: "All courses", shelves: [{ id: "", title: "", list: found }] }];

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
        groups.map(g => (
          <section key={g.id}>
            <header className="group">
              <h2>{g.title}</h2>
              <span className="soft">{count(g.shelves.reduce((n, s) => n + s.list.length, 0))}</span>
            </header>
            <div className="case">
              {g.shelves.map(s => (
                <div key={s.id}>
                  {s.title && (
                    <h3>
                      {s.title}
                      <span className="soft">{count(s.list.length)}</span>
                    </h3>
                  )}
                  <ul className="shelf">
                    {s.list.map(c => (
                      <Book key={c.id} course={c} when note={sort === "library" ? undefined : c.subcategory} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}
    </div>
  );
}
