/** Shows the Markdown of a lesson or study guide, with its pictures and its list of headings. */
import { isValidElement, useEffect, useMemo, useState, type ReactElement } from "react";
import Markdown from "react-markdown";
import { headingsOf, plugins } from "../headings.ts";
import { type Course } from "../model.ts";
import { getFile, isMissing } from "../store.ts";
import { Quiz } from "../Quiz.tsx";
import { Icon, jump } from "../ui.tsx";

export function Prose({ text, course, dir = "" }: { text: string; course: Course; dir?: string }) {
  return (
    <div className="prose">
      <Markdown
        remarkPlugins={plugins()}
        components={{
          blockquote: ({ children, className }) => {
            const kind = (["tip", "warning", "example", "important"] as const).find(k =>
              className?.split(" ").includes(k),
            );
            return kind ? (
              <div className={className} role="note">
                <p className="kind">
                  <Icon name={kind} />
                  {kind[0].toUpperCase() + kind.slice(1)}
                </p>
                {children}
              </div>
            ) : (
              <blockquote>{children}</blockquote>
            );
          },
          h2: ({ children, id }) => (
            <h2 id={id} tabIndex={-1}>
              {children}
            </h2>
          ),
          a: ({ href, children }) =>
            /^https?:/.test(href ?? "") ? (
              <a href={href} target="_blank" rel="noreferrer">
                {children}
              </a>
            ) : (
              <a href={href}>{children}</a>
            ),
          img: ({ src, alt }) =>
            typeof src !== "string" ? null : /^https?:/.test(src) ? (
              <img src={src} alt={alt ?? ""} loading="lazy" />
            ) : (
              <PackageImage course={course} path={new URL(src, `http://x/${dir}`).pathname.slice(1)} alt={alt ?? ""} />
            ),
          pre: ({ children }) => {
            const code = isValidElement(children)
              ? (children as ReactElement<{ className?: string; children?: unknown }>).props
              : undefined;
            return code?.className === "language-quiz" ? (
              <Quiz text={String(code.children)} />
            ) : (
              <pre tabIndex={0}>{children}</pre>
            );
          },
          table: ({ children }) => (
            <div className="scroll" role="region" aria-label="Table" tabIndex={0}>
              <table>{children}</table>
            </div>
          ),
          thead: ({ children, node }) =>
            node?.children.some(
              r => r.type === "element" && r.children.some(c => c.type === "element" && c.children.length),
            ) ? (
              <thead>{children}</thead>
            ) : null,
        }}
      >
        {text}
      </Markdown>
    </div>
  );
}

function PackageImage({ course, path, alt }: { course: Course; path: string; alt: string }) {
  const [src, set] = useState("");
  useEffect(() => {
    let url = "",
      live = true;
    getFile(course.uuid, decodeURIComponent(path)).then(
      b => {
        if (live) set((url = URL.createObjectURL(b)));
      },
      () => {},
    );
    return () => {
      live = false;
      URL.revokeObjectURL(url);
    };
  }, [course.uuid, course.folder, path]);
  return src ? <img src={src} alt={alt} /> : <span className="soft">{alt}</span>;
}

type Text = { key?: string; text?: string; failed?: boolean; missing?: boolean };
export function useText(course: Course | undefined, path: string | undefined) {
  const uuid = course?.uuid,
    url = path && `${uuid}/${course?.folder ?? ""}/${path}`;
  const [s, set] = useState<Text>({});
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (!uuid || !path) return;
    let live = true;
    getFile(uuid, path)
      .then(b => b.text())
      .then(
        text => live && set({ key: url, text }),
        e => live && set({ key: url, failed: true, missing: isMissing(e) }),
      );
    return () => {
      live = false;
    };
  }, [uuid, path, url, tries]);
  return {
    ...((s.key === url ? s : {}) as Text),
    retry: () => {
      set({});
      setTries(n => n + 1);
    },
  };
}
export const LoadState = ({ failed, retry }: { failed?: boolean; retry: () => void }) =>
  failed ? (
    <p role="alert">
      This text did not load.{" "}
      <button className="btn two" onClick={retry}>
        Try again
      </button>
    </p>
  ) : (
    <p className="soft loading" role="status">
      Loading
    </p>
  );

export const Toc = ({ text }: { text?: string }) => {
  const heads = useMemo(() => headingsOf(text ?? ""), [text]);
  return heads.length < 2 ? null : (
    <nav className="toc" aria-label="On this page">
      <h2>On this page</h2>
      <ul>
        {heads.map(h => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              onClick={e => {
                e.preventDefault();
                jump(h.id);
              }}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};
