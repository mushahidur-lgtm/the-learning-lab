import face from "./mascot/owl-face.webp";
import full from "./mascot/owl-full.webp";
import home from "./mascot/owl-library-scene.webp";
import small from "./mascot/owl-small.webp";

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
export function Mascot({ mood = "hello", width }: { mood?: Mood; width: number }) {
  const { small, full } = MOODS[mood];
  return (
    <img
      className="pip"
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
export const PipFace = () => <img className="face" src={face} width="36" height="36" alt="" />;

/** Pip in the library. The left of the picture stays out of view: its poster says "Kids books", and this isn't a children's app. */
export const PipAtHome = () => (
  <div className="scene">
    <img src={home} width="1344" height="756" alt="" />
  </div>
);
