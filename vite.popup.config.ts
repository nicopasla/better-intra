import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "path";
import fs from "fs";
import pkg from "./package.json" with { type: "json" };
import { cp } from "fs/promises";

const target = (process.env.TARGET || "firefox") as "firefox" | "chrome";
const outDir = process.env.BUILD_OUT_DIR || "dist";

export default defineConfig({
  plugins: [
    {
      name: "stub-shared-css-inline",
      enforce: "pre",
      resolveId(source) {
        if (
          source.endsWith("style.css?inline") ||
          source.endsWith("themes.css?inline")
        ) {
          return resolve(import.meta.dirname, "src/popup/empty-shared-css.ts");
        }
        return null;
      },
    },
    tailwindcss(),
    {
      name: "write-popup-html",
      closeBundle() {
        const popupHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Better Intra</title>
  <style>
    html, body { margin: 0; padding: 0; width: 420px; min-height: 320px; }
    #popup-root { width: 100%; min-height: 320px; background: white; }
  </style>
  <link rel="stylesheet" href="popup.css" />
</head>
<body>
  <div id="popup-root" data-theme="light">
    <div id="account-root" class="p-4"></div>
  </div>
  <script type="module" src="popup.js"></script>
</body>
</html>`;
        fs.writeFileSync(
          resolve(import.meta.dirname, outDir, "popup.html"),
          popupHtml,
          "utf-8",
        );
        console.log(`popup.html written`);
        // Copy icons
        const iconsSrc = resolve(import.meta.dirname, "public/icons");
        const iconsDst = resolve(import.meta.dirname, `${outDir}/icons`);
        if (fs.existsSync(iconsSrc)) {
          fs.mkdirSync(iconsDst, { recursive: true });
          for (const file of fs.readdirSync(iconsSrc)) {
            fs.cpSync(resolve(iconsSrc, file), resolve(iconsDst, file));
          }
          console.log(`icons copied to ${iconsDst}`);
        }
      },
    },
  ],
  build: {
    outDir: outDir,
    emptyOutDir: false,
    cssMinify: "lightningcss",
    cssCodeSplit: false,
    target: "esnext",
    rollupOptions: {
      input: { popup: resolve(import.meta.dirname, "src/popup/popup.ts") },
      output: {
        format: "es",
        entryFileNames: "[name].js",
        chunkFileNames: "popup-chunks/[name].js",
        // The popup must never emit `style.css`: that name belongs to the
        // shared shadow-root sheet emitted by the content build, and a popup
        // build that overwrote it once stripped every shadow root of its CSS.
        assetFileNames: (asset) =>
          asset.names.some((name) => name.endsWith(".css"))
            ? "popup.css"
            : "[name].[ext]",
      },
    },
  },
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __TS_VERSION__: JSON.stringify(pkg.devDependencies.typescript),
    __VITE_VERSION__: JSON.stringify(pkg.devDependencies.vite),
    __LIT_VERSION__: JSON.stringify(pkg.dependencies["lit-html"]),
    __TW_VERSION__: JSON.stringify(pkg.dependencies["@tailwindcss/vite"]),
    __DAISY_VERSION__: JSON.stringify(pkg.devDependencies.daisyui),
    __WEB_EXT_VERSION__: JSON.stringify(pkg.devDependencies["web-ext"]),
    "import.meta": "{}",
  },
});
