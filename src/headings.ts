import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { callouts } from "./model.ts";

export type Heading = { id: string; text: string };
const plain = (n: any): string =>
  n.type === "break" ? " " : (n.value ?? n.alt ?? (n.children ?? []).map(plain).join(""));
/** Markdown plugin: gives every ## heading an id of its own, made from its plain text, and lists them in `out`. */
const headings =
  (out: Heading[] = []) =>
  (tree: { children: any[] }) => {
    const used = new Set<string>();
    for (const h of tree.children) {
      if (h.type !== "heading" || h.depth !== 2) continue;
      const text = plain(h).replace(/\s+/g, " ").trim(),
        base = "h-" + text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-");
      let id = base;
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
      used.add(id);
      h.data = { hProperties: { id } };
      if (text) out.push({ id, text });
    }
  };
/** What a course's text is read with. The page and its list of headings use the same, so their ids always match. */
export const plugins = (out?: Heading[]) => [remarkGfm, callouts, [headings, out]] as any[];
export function headingsOf(text: string) {
  const out: Heading[] = [];
  Markdown({ children: text, remarkPlugins: plugins(out) }); // a plain function: it reads the text at once
  return out;
}
