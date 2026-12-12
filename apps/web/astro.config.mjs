import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import icon from "astro-icon";
import tailwindcss from "@tailwindcss/vite";
import { isIndexable } from "./src/lib/indexing.mjs";
import rehypeExternalLinks from "rehype-external-links";

export default defineConfig({
  site: "https://paul.koeck.dev",
  trailingSlash: "never",
  output: "static",
  adapter: cloudflare({ prerenderEnvironment: "node" }),
  integrations: [
    mdx(),
    sitemap({
      filter: page => isIndexable(new URL(page).pathname),
    }),
    icon(),
  ],
  prefetch: {
    prefetchAll: true,
    defaultStrategy: "hover",
  },
  experimental: {
    rustCompiler: true,
    clientPrerender: true,
  },
  vite: {
    // Keep builds and type checks from replacing the running dev server's optimized modules.
    cacheDir: process.env.npm_lifecycle_event === "dev" ? "node_modules/.vite-dev" : "node_modules/.vite",
    plugins: [tailwindcss()],
    ssr: {
      optimizeDeps: {
        // Unmatched dev requests render the 404 in workerd, which needs Iconify's CommonJS dependencies bundled.
        include: ["astro-icon/components", "astro-icon > @iconify/utils"],
        exclude: ["@cloudflare/vite-plugin"],
      },
    },
  },
  markdown: {
    shikiConfig: {
      themes: { light: "github-light", dark: "github-dark" },
    },
    rehypePlugins: [
      [rehypeExternalLinks, {
        target: "_blank",
        rel(element) {
          const href = element.properties?.href;
          if (typeof href === "string" && (
            href.includes("paul.koeck.dev") ||
            href.includes("shipsecu.re") ||
            href.includes("looksphishy.org") ||
            href.includes("namply.com")
          )) {
            return ["noopener"];
          }
          return ["noopener", "noreferrer"];
        },
      }],
    ],
  },
});
