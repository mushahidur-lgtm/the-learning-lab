/** A course's own practice page, kept apart from the app. */
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { savedPip, savedTheme, withTheme } from "../theme.ts";
import { canon, lessonsOf, type Course, type CourseProgress } from "../model.ts";
import { afterSave, unseen, type Lessons } from "../sync.ts";
import { emptied, framed, readMessage, type Practice } from "../practice.ts";
import atkinson from "@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2?url";
import corben from "@fontsource/corben/files/corben-latin-700-normal.woff2?url";
import { getFile, getProgress, mergedPractice, offerUndo, resetProgress, setProgress, useData } from "../store.ts";
import { Notice, useTitle } from "../App.tsx";

/** Practice results with the app's own list of finished lessons, which is always the right one. */
const withLessons = (s: Practice | undefined, read: Lessons) => ({ P: { ...s?.P, read }, X: s?.X });

/** Pages made before the owl design ask for Inter. They get the app's own typeface under that name. */
const FACES = [
  ["Atkinson Hyperlegible Next", "200 800", atkinson],
  ["Inter", "100 900", atkinson],
  ["Corben", "700", corben],
];
const embed = (file: string) =>
  fetch(file)
    .then(r => r.blob())
    .then(
      b =>
        new Promise<string>((ok, no) => {
          const r = new FileReader();
          r.onload = () => ok(r.result as string);
          r.onerror = no;
          r.readAsDataURL(b);
        }),
    );
let faces: Promise<string> | undefined;
/** The app's own fonts, in a form a page without any network can use. Without them the page still works. */
const fonts = () =>
  (faces ??= Promise.all(
    FACES.map(
      async ([name, weight, file]) =>
        `@font-face{font-family:"${name}";font-weight:${weight};src:url(${await embed(file)}) format("woff2")}`,
    ),
  )
    .then(all => all.join(""))
    .catch(() => {
      faces = undefined;
      return "";
    }));

/**
 * Runs a package's own page in a sandbox with no access to the shell, its storage, its sign-in or the network (public/frame.html).
 * The page asks for its saved state and posts it back; "read" in that state is the list of finished lessons.
 * Its saves can only add finished lessons. Lessons finished elsewhere while it is open are sent to it.
 * When results also came from another device, the page gets a second course:load marked merge, combines both and saves.
 * It can also ask to open a lesson or to clear the course. Everything it sends is checked in practice.ts.
 */
export function Interactive({ course }: { course: Course }) {
  useTitle(`${course.code} ${course.entryLabel ?? "interactive"}`);
  const frame = useRef<HTMLIFrameElement>(null),
    go = useNavigate(),
    [params, setParams] = useSearchParams();
  const [state, setState] = useState<"loading" | "slow" | "ready">("loading"),
    [tries, setTries] = useState(0),
    [refused, setRefused] = useState("");
  const lesson = useRef(params.get("lesson")),
    { progress, held } = useData(),
    entry = course.entry,
    uuid = course.uuid,
    folder = course.folder,
    [html, setHtml] = useState("");
  /** What the page is known to have, so its own saves aren't sent back to it */
  const has = useRef(""),
    merging = useRef(false),
    saved = progress[course.id]?.state as Practice | undefined,
    done = progress[course.id]?.done,
    other = held[course.id];
  const known = useRef<Lessons>({});
  const again = () => {
    setHtml("");
    setState("loading");
    setTries(n => n + 1);
  };
  // shortcut: files the page links to beside itself won't load, inline them or serve packages from their own address
  useEffect(() => {
    if (!entry) return;
    let live = true;
    Promise.all([getFile(uuid, entry).then(b => b.text()), fonts()]).then(
      ([page, face]) => {
        if (live) setHtml(framed(withTheme(page, savedTheme(), savedPip()), face));
      },
      () => live && setState("slow"),
    );
    return () => {
      live = false;
    };
  }, [uuid, entry, folder, tries]);
  useEffect(() => {
    if (state !== "ready") return;
    const results = saved !== undefined && (other !== undefined || canon(saved) !== has.current),
      lessons = done ?? {};
    if (!results && !Object.keys(unseen(lessons, known.current)).length) return;
    if (results) {
      has.current = canon(saved);
      merging.current = true;
    }
    known.current = { ...known.current, ...lessons };
    frame.current?.contentWindow?.postMessage(
      { type: "course:load", merge: true, data: withLessons(results ? saved : undefined, lessons) },
      "*",
    );
  }, [state, saved, done, other]);
  useEffect(() => {
    if (state !== "loading") return;
    const t = setTimeout(() => setState("slow"), 5000);
    return () => clearTimeout(t);
  }, [state]);
  const heldNow = useRef(other),
    page = useRef(html),
    whole = useRef<CourseProgress>(undefined);
  heldNow.current = other;
  page.current = html;
  useEffect(() => {
    const ids = new Set(lessonsOf(course).map(l => l.id));
    // The page's word alone isn't enough to lose results for good
    const canUndo = (was: CourseProgress, text: string) =>
      offerUndo(text, async () => {
        setProgress(course.id, () => was, was.last);
        whole.current = undefined;
        again();
      });
    const onMessage = (e: MessageEvent) => {
      if (!frame.current || e.source !== frame.current.contentWindow) return;
      // "*" because a sandboxed page has no address of its own. The site's policy keeps the frame from going anywhere else.
      if (e.data?.type === "frame:ready") {
        frame.current.contentWindow!.postMessage({ type: "frame:page", html: page.current }, "*");
        return;
      }
      const m = readMessage(e.data, ids),
        p = getProgress(course.id),
        saved = p.state as Practice | undefined;
      if (!m) return;
      if (m.type === "bad") {
        setRefused(m.why);
        return;
      }
      if (m.type === "ready") {
        const held = heldNow.current as Practice | undefined;
        has.current = canon(p.state);
        known.current = p.done;
        frame.current.contentWindow!.postMessage(
          { type: "course:load", data: withLessons(saved, p.done), lesson: lesson.current, at: p.at },
          "*",
        );
        if (held !== undefined) {
          merging.current = true;
          frame.current.contentWindow!.postMessage(
            { type: "course:load", merge: true, data: withLessons(held, p.done) },
            "*",
          );
        }
        setState("ready");
        // Used once, so a reload returns to the set in progress instead of starting another
        if (lesson.current) {
          lesson.current = null;
          setParams({}, { replace: true });
        }
      }
      if (m.type === "open") go(`/c/${course.id}/l/${m.lesson}`);
      if (m.type === "reset") {
        // The page has already saved its empty results by now, so the copy is from before that
        const was = whole.current ?? p;
        whole.current = undefined;
        has.current = canon(m.state);
        resetProgress(course.id, m.state);
        canUndo(was, `${course.code} was reset: its practice results and finished lessons are cleared.`);
      }
      if (m.type === "save") {
        const read = m.state.P?.read,
          done = afterSave(p.done, read, known.current, ids);
        if (emptied(saved, m.state)) {
          whole.current = p;
          canUndo(p, `The practice results of ${course.code} were cleared.`);
        }
        known.current = { ...known.current, ...(read as Lessons | undefined) };
        has.current = canon(m.state);
        setRefused("");
        if (merging.current) {
          merging.current = false;
          mergedPractice(course.id);
        }
        setProgress(course.id, x => ({ ...x, done, state: m.state }));
      }
    };
    addEventListener("message", onMessage);
    return () => removeEventListener("message", onMessage);
  }, [course, go, setParams]);
  if (!course.entry) return <Notice title="No practice here">This course doesn't have an interactive page.</Notice>;
  return (
    <>
      {refused && (
        <p className="alert" role="alert">
          This page sent something that can't be saved: {refused}. Your last saved results are kept.
        </p>
      )}
      {state !== "ready" && (
        <p className="wait" role="status">
          {state === "loading" ? (
            "Loading"
          ) : (
            <>
              This page hasn't loaded yet.{" "}
              <button className="btn two" onClick={again}>
                Try again
              </button>
            </>
          )}
        </p>
      )}
      {html && (
        <iframe
          key={tries}
          ref={frame}
          className="frame"
          title={`${course.code} ${course.entryLabel ?? "interactive page"}`}
          src={import.meta.env.BASE_URL + "frame.html"}
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
        />
      )}
    </>
  );
}
