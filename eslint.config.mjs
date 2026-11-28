import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const sourceFiles = [
  "src/**/*.{js,jsx,mjs,ts,tsx,mts,cts}",
  "app/**/*.{js,jsx,mjs,ts,tsx,mts,cts}",
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // React Compiler diagnostics that eslint-config-next leaves off by default.
  // eslint-config-next already registers eslint-plugin-react-hooks (v7), whose
  // rules are the compiler-backed ones since React Compiler 1.0, so they are
  // referenced through its `react-hooks/` prefix and need no extra dependency.
  // These categories are compile errors that make the compiler skip a component
  // (todo/invariant/syntax), disable it through a suppression, or reject it
  // through the hooks validation, and the presets ship them turned off. `warn`
  // (never `error`) keeps CI green while making every skip visible.
  {
    files: sourceFiles,
    rules: {
      "react-hooks/hooks": "warn",
      "react-hooks/invariant": "warn",
      "react-hooks/rule-suppression": "warn",
      "react-hooks/syntax": "warn",
      "react-hooks/todo": "warn",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
