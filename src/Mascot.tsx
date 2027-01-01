import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { savedPip, watchPip } from "./theme.ts";
import { Spark } from "./ui.tsx";
import face from "./mascot/owl-face.webp";
import full from "./mascot/owl-full.webp";
import home from "./mascot/owl-library-scene.webp";
import small from "./mascot/owl-small.webp";

export const usePip = () => useSyncExternalStore(watchPip, savedPip);

export type Mood = "hello" | "thinking" | "celebrate" | "sleepy";
/** One picture for now. To give a mood its own, import it here and change its line. */
const MOODS: Record<Mood, { small: string; full: string }> = {
  hello: { small, full },
  thinking: { small, full },
  celebrate: { small, full },
  sleepy: { small, full },
};

/**
 * Pip the owl. Decoration only: what Pip has to say is normal text beside it.
 * The books under Pip end in a flat edge, so let it stand on the edge of something. `width` is the widest it gets.
 */
export function Mascot({ mood = "hello", width, move }: { mood?: Mood; width: number; move?: "hop" | "cheer" }) {
  const mode = usePip();
  if (mode === "hidden") return null;
  const { small, full } = MOODS[mood];
  return (
    <img
      className={move && mode === "lively" ? `pip ${move}` : "pip"}
      src={small}
      srcSet={`${small} 384w, ${full} 769w`}
      sizes={`${width}px`}
      width={width}
      height={Math.round((width * 713) / 769)}
      alt=""
    />
  );
}

/** Pip's face, for the logo. */
export const PipFace = () =>
  usePip() === "hidden" ? null : <img className="face" src={face} width="36" height="36" alt="" />;

/** Sparks from Pip's book. They fly for a moment when Pip is lively, and hang still when nothing may move. */
export function Sparks({ count }: { count: number }) {
  const mode = usePip();
  if (mode === "hidden") return null;
  return (
    <span className={mode === "lively" ? "sparks fly" : "sparks"} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={
            {
              "--turn": `${-172 + (i * 164) / count}deg`,
              "--far": `${70 + ((i * 53) % 90)}px`,
              "--late": `${(i % 4) * 50}ms`,
            } as React.CSSProperties
          }
        >
          <Spark />
        </i>
      ))}
    </span>
  );
}

/** Pip on a piece of shelf */
export const Perch = ({ mood, width }: { mood: Mood; width: number }) =>
  usePip() === "hidden" ? null : (
    <div className="perch">
      <Mascot mood={mood} width={width} />
    </div>
  );

/** The top of a page where Pip stands on a board: the title, Pip's line, and what to do. */
export const Desk = ({
  title,
  says,
  mood,
  children,
}: {
  title: string;
  says: string;
  mood?: Mood;
  children?: ReactNode;
}) => (
  <div className="hero desk">
    <div className="say">
      <h1>{title}</h1>
      <p className="lede">{says}</p>
      {children}
    </div>
    {usePip() !== "hidden" && (
      <>
        <Mascot mood={mood} width={210} />
        <div className="board" />
      </>
    )}
  </div>
);

/** Words while something loads. Pip only comes when it takes more than a second. */
export function Waiting({ children }: { children: string }) {
  const [late, setLate] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLate(true), 1000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="page">
      <p className="soft" role="status">
        {children}
      </p>
      {late && <Perch mood="thinking" width={160} />}
    </div>
  );
}

/** Pip in the library. The left of the picture stays out of view: its poster says "Kids books", and this isn't a children's app. */
export const PipAtHome = () => (
  <div className="scene">
    <img src={home} width="1344" height="756" alt="" />
  </div>
);
