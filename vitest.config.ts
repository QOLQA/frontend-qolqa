import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  // The React Compiler runs in the Next.js build (`reactCompiler: true`), so tests must use the
  // same transform; otherwise compiler-only regressions (e.g. memoized `register()` calls in
  // react-hook-form forms) are invisible to the suite.
  plugins: [react({ babel: { plugins: [["babel-plugin-react-compiler", { target: "19" }]] } })],
  test: {
    environment: "jsdom",
    globals: true,
    environmentOptions: {
      jsdom: {
        url: "http://localhost:3000",
      },
    },
    setupFiles: ["./vitest.setup.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
      "@fsd": path.resolve(__dirname, "src"),
    },
  },
});
