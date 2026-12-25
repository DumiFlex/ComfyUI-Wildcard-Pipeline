import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import cssInjectedByJsPlugin from "vite-plugin-css-injected-by-js";
import { resolve } from "node:path";

import { copyFileSync, existsSync, readFileSync, rmSync } from "node:fs";

const PROJECT_ROOT = resolve(import.meta.dirname, "..");

// Inject package.json `version` + `license` into the bundle as
// `__APP_VERSION__` + `__APP_LICENSE__`. AppTopbar.vue, the release
// check composable, and the Settings About card read these constants
// instead of duplicating strings. Source of truth: package.json.
// Semantic-release writes back to `version` on every release, so the
// SPA's displayed version follows automatically. License is stamped
// once at publish time and stays in sync with pyproject.toml.
const pkg = JSON.parse(readFileSync(resolve(PROJECT_ROOT, "package.json"), "utf-8")) as {
  version: string;
  license: string;
};
const APP_VERSION = pkg.version;
const APP_LICENSE = pkg.license;

// The shared component kit comes from npm (@dumiflex/wp-kit, source .vue /
// .ts / CSS) and is imported as `@/kit/<file>`, so that alias points into the
// package. Its version is `__KIT_VERSION__`, for the Settings About card.
const KIT_DIR = resolve(PROJECT_ROOT, "node_modules/@dumiflex/wp-kit/src");
const kitPkg = JSON.parse(readFileSync(resolve(KIT_DIR, "../package.json"), "utf-8")) as { version: string };
const KIT_VERSION = { version: kitPkg.version };

// Two build targets controlled by --mode flag:
//   pnpm build:extension → js/main.js  (ComfyUI web extension, critical-path bundle)
//   pnpm build:manager   → web_dist/   (standalone SPA, post-MVP)

export default defineConfig(({ mode }) => {
  const isExtension = mode === "extension" || mode === "development";

  const common = {
    root: PROJECT_ROOT,
    plugins: [vue()],
    resolve: {
      // "@/kit" before "@": the first prefix that matches wins.
      alias: {
        "@/kit": KIT_DIR,
        "@": resolve(PROJECT_ROOT, "./src"),
        vue: "vue/dist/vue.runtime.esm-bundler.js",
      },
    },
    define: {
      "process.env.NODE_ENV": JSON.stringify("production"),
      __APP_VERSION__: JSON.stringify(APP_VERSION),
      __APP_LICENSE__: JSON.stringify(APP_LICENSE),
      __KIT_VERSION__: JSON.stringify(KIT_VERSION),
    },
    // PostCSS config moved to `config/postcss.config.js` — Vite no
    // longer auto-discovers it from the project root, so point at it
    // explicitly. Tailwind's own config path is referenced from
    // inside that file.
    css: {
      postcss: resolve(PROJECT_ROOT, "config/postcss.config.js"),
    },
  };

  // `pnpm build:agent` → wp_agent/checks.mjs: the canvas checks as one Node
  // script, for the headless workflow checks (`python -m wp_agent check`) and
  // the agent MCP server. Runs after build:extension (which empties js/).
  if (mode === "agent") {
    return {
      ...common,
      // Bare `vue` only: the runtime build, without the template compiler.
      resolve: {
        alias: [
          { find: /^@\/kit\//, replacement: `${KIT_DIR}/` },
          { find: /^@\//, replacement: `${resolve(PROJECT_ROOT, "./src")}/` },
          { find: /^vue$/, replacement: "vue/dist/vue.runtime.esm-bundler.js" },
        ],
      },
      // The checks never draw: every `.vue` import (all lazy, from widget
      // glue the walkers share a file with) becomes an empty module.
      plugins: [{
        name: "wp-agent-no-ui",
        enforce: "pre" as const,
        resolveId: (id: string) => (id.endsWith(".vue") ? "\0wp-agent-empty-vue" : null),
        load: (id: string) => (id === "\0wp-agent-empty-vue" ? "export default {};" : null),
      }],
      build: {
        target: "node20",
        ssr: resolve(PROJECT_ROOT, "src/agent/cli.ts"),
        outDir: "wp_agent",
        emptyOutDir: false,
        minify: false,
        sourcemap: false,
        rolldownOptions: {
          output: { entryFileNames: "checks.mjs", format: "es" as const, codeSplitting: false as const },
        },
      },
      ssr: { noExternal: true },
      // No public/ copy into wp_agent/.
      publicDir: false as const,
    };
  }

  if (isExtension) {
    return {
      ...common,
      // cssInjectedByJsPlugin with relativeCSSInjection inlines each chunk's
      // CSS into that chunk's JS so dynamic imports auto-inject styles at
      // runtime. Vite library mode emits CSS files but never <link>s them, and
      // ComfyUI loads main.js as a bare ES module — no auto-loading. See
      // CLAUDE.md "Frontend overview" for the why. Entry chunk stays CSS-free
      // because all our styles live in lazy widget chunks.
      plugins: [vue(), cssInjectedByJsPlugin({ relativeCSSInjection: true })],
      build: {
        // ES2022 needed for top-level `await` in main.ts (preloads widget chunks
        // before registerExtension so getCustomWidgets factories can run sync).
        target: "es2022",
        lib: {
          entry: resolve(PROJECT_ROOT, "src/main.ts"),
          formats: ["es"] as const,
          fileName: "main",
        },
        rolldownOptions: {
          external: ["#comfyui/app"],
          output: {
            dir: "js",
            entryFileNames: "main.js",
            // `.mjs`, not `.js`: ComfyUI's /api/extensions lists every `**/*.js`
            // under WEB_DIRECTORY and the frontend imports each one at page
            // load, which turned every lazy chunk eager (all 62 files, ~421 KB
            // gzip, even on a canvas with no WP node). Only the entry keeps
            // `.js` so ComfyUI still finds it. ComfyUI serves extension files
            // through aiohttp's `web.static`, whose MIME table is Python's
            // built-in one (not the Windows registry), and that maps `.mjs` to
            // JavaScript on every Python we support (3.10+).
            chunkFileNames: "assets/[name]-[hash].mjs",
            assetFileNames: "assets/[name]-[hash][extname]",
            // `src/boot.ts` and everything it imports statically in ONE chunk,
            // so an empty canvas loads main.js + boot and nothing else.
            // Rolldown splits what lazy chunks share with boot into files of
            // their own otherwise (55 of them).
            codeSplitting: {
              groups: [{ name: "boot", test: /[\\/]src[\\/]boot\.ts$/, includeDependenciesRecursively: true }],
            },
            // Rewrite the alias to ComfyUI's runtime URL so the browser can
            // resolve it. ComfyUI serves /scripts/app.js as the live app.
            paths: { "#comfyui/app": "/scripts/app.js" },
          },
        },
        // No maps by default. This used to be `"hidden"`, which still WRITES
        // every .map file and merely omits the `sourceMappingURL` comment — so
        // nothing ever loaded them and they shipped anyway. Measured on a real
        // registry install (2026-08-06): 22.5 MB of sourcemaps on disk that no
        // browser had ever requested, in a 38 MB extension folder.
        //
        // `pack-release.mjs` excluded `*.map` from the GitHub zip, but the
        // registry package is built from `pyproject.toml`'s
        // `includes = ["js", "web"]`, which has no exclusion — so the fix has
        // to be "don't emit them", not "filter them out downstream".
        //
        // Set WP_DEBUG_MAPS=1 to get linked maps and a readable stack trace out
        // of a user-reported crash:
        //   WP_DEBUG_MAPS=1 pnpm build:extension
        sourcemap: process.env.WP_DEBUG_MAPS === "1" ? true : false,
        cssCodeSplit: true,
        reportCompressedSize: true,
        emptyOutDir: true,
      },
      test: {
        environment: "jsdom",
        globals: true,
        include: ["src/**/*.test.ts"],
        setupFiles: ["./src/test-setup.ts"],
      },
    };
  }

  // Manager SPA — Vue 3 + PrimeVue + Tailwind, served by aiohttp at /wp/
  // The inline plugin renames the emitted HTML → web/index.html so aiohttp's
  // SPA fallback (which serves web/index.html) picks it up correctly.
  // Vite ≥5.4 emits the HTML directly to web/manager.html (basename only);
  // older versions used web/src/manager.html (full relative path). Handle both.
  // If Vite already emitted to web/index.html (future-proof), skip the copy.
  // PrimeIcons ships @font-face declarations for eot/ttf/woff/svg/woff2.
  // Every modern browser ComfyUI supports loads only the woff2; the rest
  // are dead weight (~600 KB combined, including a 342 KB SVG sprite).
  // Strip them at transform time so Vite never emits the asset files.
  const stripLegacyIconFonts = {
    name: "strip-primeicons-legacy-fonts",
    enforce: "pre" as const,
    transform(code: string, id: string): string | undefined {
      // Strip the legacy @font-face src list down to just woff2. Vite's CSS
      // asset resolver runs after the `transform` hook, so the eot/ttf/woff/
      // svg url() references never make it into the dependency graph and
      // Vite never emits those font assets. ~600 KB saved per build.
      if (!id.includes("primeicons") || !id.endsWith(".css")) return undefined;
      return code.replace(
        /src:\s*url\([^)]*\.eot[^)]*\);\s*src:[\s\S]*?;/,
        "src: url('./fonts/primeicons.woff2') format('woff2');",
      );
    },
  };

  const renameManagerHtml = {
    name: "rename-manager-html",
    closeBundle() {
      const dest = resolve(PROJECT_ROOT, "web/index.html");
      const candidates = [
        resolve(PROJECT_ROOT, "web/manager.html"),
        resolve(PROJECT_ROOT, "web/src/manager.html"),
      ];
      for (const src of candidates) {
        if (existsSync(src)) {
          copyFileSync(src, dest);
          rmSync(resolve(PROJECT_ROOT, src.endsWith("src/manager.html") ? "web/src" : src), {
            recursive: true,
            force: true,
          });
          return;
        }
      }
      // Vite already wrote web/index.html directly — nothing to do.
    },
  };

  return {
    ...common,
    base: "/wp/",
    plugins: [...(common.plugins as []), stripLegacyIconFonts, renameManagerHtml],
    build: {
      outDir: "web",
      emptyOutDir: true,
      rolldownOptions: {
        input: resolve(PROJECT_ROOT, "src/manager.html"),
      },
    },
    test: {
      environment: "jsdom",
      globals: true,
      include: ["src/**/*.test.ts", "src/manager/**/*.test.ts"],
      setupFiles: ["./src/test-setup.ts"],
    },
  };
});
