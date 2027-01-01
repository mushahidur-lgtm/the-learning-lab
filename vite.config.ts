import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { URL as PROJECT } from "./src/project.ts";

/** What the published page may load and talk to. The development server needs more, so it goes without. */
export const policy = (api: string) =>
  [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
    "font-src 'self' data:",
    "img-src 'self' https: data: blob:", // lessons and Udemy pictures can be anywhere
    `connect-src 'self' ${new URL(api).origin}`,
    "frame-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join("; ");

export default defineConfig(({ mode }) => ({
  base: process.env.BASE_PATH ?? "/",
  server: { host: "127.0.0.1" },
  plugins: [
    react(),
    {
      name: "content-security-policy",
      apply: "build" as const,
      transformIndexHtml: () => [
        {
          tag: "meta",
          attrs: {
            "http-equiv": "Content-Security-Policy",
            content: policy(loadEnv(mode, process.cwd()).VITE_SUPABASE_URL ?? PROJECT),
          },
          injectTo: "head-prepend" as const,
        },
      ],
    },
  ],
}));
