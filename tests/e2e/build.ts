// Builds the real site once, with only src/db.ts swapped. The published security policy is in it, because it is part of what is tested.
import { fileURLToPath } from "node:url";
import { build } from "vite";

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));
await build({ root: at("../.."), logLevel: "error", build: { outDir: at("../../node_modules/.e2e"), emptyOutDir: true }, plugins: [{ name: "test-db", enforce: "pre", resolveId: (id, from) => id === "./db.ts" && from?.replaceAll("\\", "/").includes("/src/") ? at("./db.ts") : undefined }] });
