import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  // Build-time constants injected by vite.config.ts; needed so that modules
  // importing hubSettings.data.ts can be loaded in tests.
  define: {
    __APP_VERSION__: JSON.stringify("test"),
    __TS_VERSION__: JSON.stringify("test"),
    __VITE_VERSION__: JSON.stringify("test"),
    __LIT_VERSION__: JSON.stringify("test"),
    __TW_VERSION__: JSON.stringify("test"),
    __DAISY_VERSION__: JSON.stringify("test"),
    __WEB_EXT_VERSION__: JSON.stringify("test"),
  },
  test: {
    globals: true,
    environment: "jsdom",
    pool: "threads",
    isolate: false,
    setupFiles: ["./tests/setup.ts"],
    // The worker has its own vitest install and node environment; running its
    // suite from here would execute it under jsdom with the extension's chrome
    // mock (and would need the worker's deps on a root-only install).
    exclude: [...configDefaults.exclude, "better-intra-worker/**"],
  },
});