import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from "react";
import { Link, Route, Routes, useLocation } from "react-router";
import { dismissUndo, proceed, useStore } from "./store.ts";
import { RefusedChanges } from "./Refused.tsx";
import { Drawer, Icon, PageHead, useDrawer, useMedia } from "./ui.tsx";
import { Mascot } from "./Mascot.tsx";
import { PIP } from "./pip.ts";
import { Brand, Sidebar } from "./Sidebar.tsx";
import { Library } from "./Library.tsx";
import { SignIn } from "./SignIn.tsx";
import { NextStep } from "./Security.tsx";

const page =
  <K extends string>(get: () => Promise<Record<K, ComponentType>>, name: K) =>
  () =>
    get().then(
      m => ({ default: m[name] }),
      () => ({ default: PageFailed }),
    );
const manage = () => import("./Manage.tsx"),
  study = () => import("./Study.tsx"),
  account = () => import("./Account.tsx");
const Revision = lazy(page(() => import("./Revision.tsx"), "Revision"));
const Tutor = lazy(page(() => import("./Tutor.tsx"), "Tutor"));
const PlanTime = lazy(page(() => import("./Plan.tsx"), "PlanTime"));
const Help = lazy(page(() => import("./Help.tsx"), "Help"));
const Organise = lazy(page(manage, "Organise")),
  AddCourse = lazy(page(manage, "AddCourse"));
const Dashboard = lazy(page(study, "Dashboard")),
  Paths = lazy(page(study, "Paths")),
  Settings = lazy(page(account, "Settings"));
// Holds the Markdown reader, which the other pages don't need
const courseCode = page(() => import("./Course.tsx"), "CourseWorkspace");
const early = location.pathname.startsWith(import.meta.env.BASE_URL + "c/") ? courseCode() : undefined; // fetched alongside the library
const CourseWorkspace = lazy(() => early ?? courseCode());

const SIDE = "learning-lab-sidebar";
const savedSide = () => {
  try {
    const v = localStorage.getItem(SIDE);
    return v === null ? undefined : v === "open";
  } catch {
    return undefined;
  }
};

export function App() {
  const { user, data, loadFailed, waiting, volatile, refused, undo, step } = useStore(),
    [undoing, setUndoing] = useState(""),
    was = useRef(user);
  const [menu, showMenu, closeMenu] = useDrawer("menu");
  const [picked, setPicked] = useState(savedSide);
  const small = useMedia("(max-width:900px)"),
    medium = useMedia("(max-width:1500px)");
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null),
    shown = useRef(pathname);

  // After signing in, focus must not stay on a form that is gone
  useEffect(() => {
    if (was.current === null && user) main.current?.focus({ preventScroll: true });
    was.current = user;
  }, [user]);
  useEffect(() => {
    if (shown.current === pathname) return;
    shown.current = pathname;
    scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  const open = picked ?? !(medium && /^\/c\/[^/]+\/l\//.test(pathname)); // reading needs the width more
  const fold = () => {
    setPicked(!open);
    try {
      localStorage.setItem(SIDE, open ? "closed" : "open");
    } catch {
      /* not remembered */
    }
  };

  if (user === undefined)
    return (
      <p className="wait soft" role="status">
        Loading
      </p>
    );
  if (user === null) return <SignIn />;
  if (step) return <NextStep />;
  const takeBack = async () => {
    setUndoing("busy");
    try {
      await undo!.run();
      dismissUndo();
      setUndoing("");
    } catch (e: any) {
      setUndoing(e.message);
    }
  };
  return (
    <div className={`shell ${small ? "small" : open ? "wide" : "rail"}`}>
      <a
        className="skip"
        href="#main"
        onClick={e => {
          e.preventDefault();
          main.current?.focus();
        }}
      >
        Skip to content
      </a>
      {small ? (
        <header className="topbar">
          <button className="bare" aria-haspopup="dialog" onClick={showMenu}>
            <Icon name="menu" />
            Menu
          </button>
          <Link to="/" className="brand">
            <Brand />
          </Link>
          <Drawer open={menu} onClose={closeMenu} label="Menu">
            {data && <Sidebar {...data} inDrawer />}
          </Drawer>
        </header>
      ) : (
        <aside className="side">
          <button
            className="bare fold"
            aria-expanded={open}
            aria-label={open ? "Collapse sidebar" : "Open sidebar"}
            title={open ? "Collapse sidebar" : "Open sidebar"}
            onClick={fold}
          >
            <Icon name={open ? "collapse" : "expand"} />
          </button>
          {data && <Sidebar {...data} rail={!open} />}
        </aside>
      )}
      <main id="main" ref={main} tabIndex={-1}>
        {waiting && (
          <p className="alert" role="alert">
            {waiting === "some"
              ? `Some changes aren't saved online yet. ${volatile ? "This browser can't keep them, so leave this page open. The app" : "They're kept in this browser, and the app"} keeps trying. Everything else is saved.`
              : volatile
                ? "Your latest changes aren't saved, and this browser can't keep them. Leave this page open until the connection is back."
                : "Your latest changes aren't saved online yet. They're kept in this browser and will be sent when the connection is back."}
          </p>
        )}
        {refused && <RefusedChanges list={refused} />}
        {undo && (
          <p className="alert" role="status">
            {undo.text}{" "}
            <button className="btn two" disabled={undoing === "busy"} onClick={takeBack}>
              Undo
            </button>{" "}
            <button
              className="bare"
              onClick={() => {
                dismissUndo();
                setUndoing("");
              }}
            >
              Close
            </button>
            {undoing && undoing !== "busy" && <span className="error"> {undoing}</span>}
          </p>
        )}
        {loadFailed ? (
          <Notice title="The library did not load">
            Check your connection, then try again. If you haven't used the app for a week, Supabase may have paused the
            project: open its dashboard and restore it.{" "}
            <button className="btn" onClick={proceed}>
              Try again
            </button>
          </Notice>
        ) : !data ? (
          <p className="page soft" role="status">
            Loading the library
          </p>
        ) : (
          <Suspense
            fallback={
              <p className="page soft" role="status">
                Loading
              </p>
            }
          >
            <Routes>
              <Route path="/library" element={<Library />} />
              <Route path="/c/:id/*" element={<CourseWorkspace />} />
              <Route path="/" element={<Dashboard />} />
              <Route path="/paths" element={<Paths />} />
              <Route path="/revision" element={<Revision />} />
              <Route path="/tutor" element={<Tutor />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/organise" element={<Organise />} />
              <Route path="/add" element={<AddCourse />} />
              <Route path="/plan" element={<PlanTime />} />
              <Route path="/help" element={<Help />} />
              <Route
                path="*"
                element={
                  <Notice title="Page not found" pip>
                    {PIP.lost} <Link to="/library">Open the library</Link>
                  </Notice>
                }
              />
            </Routes>
          </Suspense>
        )}
      </main>
    </div>
  );
}

export function useTitle(t: string) {
  useEffect(() => {
    document.title = `${t} | The Learning Lab`;
  }, [t]);
}
export function Notice({ title, children, pip }: { title: string; children: React.ReactNode; pip?: boolean }) {
  useTitle(title);
  return (
    <div className="page">
      <PageHead title={title}>{children}</PageHead>
      {pip && (
        <div className="perch">
          <Mascot mood="thinking" width={260} />
        </div>
      )}
    </div>
  );
}
const PageFailed = () => (
  <Notice title="This page did not load">
    Check your connection, then try again.{" "}
    <button className="btn" onClick={() => location.reload()}>
      Try again
    </button>
  </Notice>
);
