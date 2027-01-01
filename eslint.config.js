import js from "@eslint/js";
import hooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import ts from "typescript-eslint";

// Layout is Prettier's job. TypeScript finds unknown names, so ESLint needs no list of browser globals.
export default defineConfig(globalIgnores(["dist", "courses", "test-results"]), {
  files: ["**/*.{ts,tsx}"],
  extends: [js.configs.recommended, ts.configs.recommended],
  plugins: { "react-hooks": hooks },
  rules: {
    // Only the two rules every React app needs. The plugin's others are for the React Compiler, which this app doesn't use
    "react-hooks/rules-of-hooks": "error",
    "react-hooks/exhaustive-deps": "error",
    // Calendar files and backups may hold no control characters, so the code looks for them on purpose
    "no-control-regex": "off",
    // Course files, backups and database rows are checked when they are read, not by their type
    "@typescript-eslint/no-explicit-any": "off",
    "@typescript-eslint/no-unused-vars": [
      "error",
      { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true },
    ],
  },
});
