import { useState, type ReactNode } from "react";
import { NavLink } from "react-router";
import type { Category, Course } from "./model.ts";
import { Icon } from "./ui.tsx";

const GLOBAL = [
  ["/", "Dashboard", "home"],
  ["/library", "Course Library", "library"],
  ["/paths", "Learning Paths", "path"],
  ["/revision", "Revision", "again"],
  ["/tutor", "Tutor", "talk"],
  ["/settings", "Settings", "settings"],
  ["/help", "Help", "help"],
] as const;
export const Brand = () => (
  <>
    <svg className="logo" viewBox="0 0 26 10" aria-hidden="true">
      <path d="M0 0h12v10H0z" />
      <path d="M14 0h7v10h-7zM23 0h3v10h-3z" opacity=".4" />
    </svg>
    <span>The Learning Lab</span>
  </>
);
const KEY = "learning-lab-closed";
const readClosed = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

export function Sidebar({
  tree,
  courses,
  inDrawer,
  rail,
}: {
  tree: Category[];
  courses: Course[];
  inDrawer?: boolean;
  rail?: boolean;
}) {
  const [closed, setClosed] = useState(readClosed);
  const toggle = (id: string) => {
    const next = closed.includes(id) ? closed.filter(x => x !== id) : [...closed, id];
    setClosed(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* not remembered */
    }
  };
  const branch = (id: string, title: string, depth: number, children: ReactNode, count?: number) => {
    const open = !closed.includes(id);
    return (
      <li key={id}>
        <button className={`branch d${depth}`} aria-expanded={open} onClick={() => toggle(id)}>
          <Icon name={open ? "down" : "right"} />
          <span>{title}</span>
          {count !== undefined && <span className="count">{count}</span>}
        </button>
        {open && <ul>{children}</ul>}
      </li>
    );
  };
  return (
    <>
      {!rail && (
        <p className="brand">
          <Brand />
        </p>
      )}
      <nav aria-label="Main">
        <ul>
          {GLOBAL.map(([to, label, icon]) => (
            <li key={to}>
              <NavLink to={to} end={to === "/"} replace={inDrawer} title={rail ? label : undefined}>
                <Icon name={icon} />
                <span className={rail ? "sr" : undefined}>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      {!rail && (
        <nav aria-label="Library tree">
          <div className="treehead">
            <h2>Library</h2>
            <NavLink to="/organise" replace={inDrawer}>
              Edit<span className="sr"> library</span>
            </NavLink>
          </div>
          <ul className="tree">
            {tree.map(cat =>
              branch(
                cat.id,
                cat.title,
                1,
                cat.children.map(sub =>
                  branch(
                    sub.id,
                    sub.title,
                    2,
                    sub.courses.map(id => {
                      const c = courses.find(x => x.id === id);
                      return (
                        c && (
                          <li key={id}>
                            <NavLink className="d3" to={`/c/${id}`} title={c.title} replace={inDrawer}>
                              {c.code}
                            </NavLink>
                          </li>
                        )
                      );
                    }),
                    sub.courses.length,
                  ),
                ),
              ),
            )}
          </ul>
        </nav>
      )}
    </>
  );
}
