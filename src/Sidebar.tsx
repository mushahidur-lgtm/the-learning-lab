import { useState, type ReactNode } from "react";
import { NavLink } from "react-router";
import type { Category, Course } from "./model.ts";
import { Icon } from "./ui.tsx";

const GLOBAL = [["/", "Dashboard"], ["/library", "Course Library"], ["/paths", "Learning Paths"], ["/notes", "My Notes"], ["/bookmarks", "Bookmarks"], ["/settings", "Settings"]];
const KEY = "learning-lab-closed";
const readClosed = (): string[] => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };

export function Sidebar({ tree, courses, inDrawer }: { tree: Category[]; courses: Course[]; inDrawer?: boolean }) {
  const [closed, setClosed] = useState(readClosed);
  const toggle = (id: string) => {
    const next = closed.includes(id) ? closed.filter(x => x !== id) : [...closed, id];
    setClosed(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* not remembered */ }
  };
  const branch = (id: string, title: string, depth: number, children: ReactNode, count?: number) => {
    const open = !closed.includes(id);
    return (
      <li key={id}>
        <button className={`branch d${depth}`} aria-expanded={open} onClick={() => toggle(id)}>
          <Icon name={open ? "down" : "right"} /><span>{title}</span>{count !== undefined && <span className="count">{count}</span>}
        </button>
        {open && <ul>{children}</ul>}
      </li>
    );
  };
  return (
    <>
      <p className="brand">The Learning Lab</p>
      <nav aria-label="Main">
        <ul>{GLOBAL.map(([to, label]) => <li key={to}><NavLink to={to} end={to === "/"} replace={inDrawer}>{label}</NavLink></li>)}</ul>
      </nav>
      <nav aria-label="Library tree">
        <div className="treehead"><h2 className="label">Library</h2><NavLink to="/organise" replace={inDrawer}>Edit<span className="sr"> library</span></NavLink></div>
        <ul className="tree">
          {tree.map(cat => branch(cat.id, cat.title, 1, cat.children.map(sub =>
            branch(sub.id, sub.title, 2, sub.courses.map(id => {
              const c = courses.find(x => x.id === id);
              return c && <li key={id}><NavLink className="d3" to={`/c/${id}`} title={c.title} replace={inDrawer}>{c.code}</NavLink></li>;
            }), sub.courses.length))))}
        </ul>
      </nav>
    </>
  );
}
