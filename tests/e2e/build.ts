// Builds the real site once, with only src/db.ts swapped. The published security policy is in it, because it is part of what is tested.
import { fileURLToPath } from "node:url";
import { build } from "vite";

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));
// The site lives below its host's root, so it is tested there too
export const BASE = "/the-learning-lab/";
if (import.meta.main)
  await build({
    base: BASE,
    root: at("../.."),
    logLevel: "error",
    build: { outDir: at("../../node_modules/.e2e"), emptyOutDir: true },
    plugins: [
      {
        name: "test-db",
        enforce: "pre",
        resolveId: (id, from) =>
          /^\.\.?\/db\.ts$/.test(id) && from?.replaceAll("\\", "/").includes("/src/") ? at("./db.ts") : undefined,
        // The live database must never end up in the test site
        load: id => {
          if (id.replaceAll("\\", "/").endsWith("/src/db.ts"))
            throw new Error("src/db.ts was not swapped for the test one.");
        },
      },
    ],
  });
