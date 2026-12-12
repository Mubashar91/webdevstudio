import { defineConfig, transformWithEsbuild, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { readFile } from "node:fs/promises";
import { componentTagger } from "lovable-tagger";
import {
  ROUTES,
  SITE_NAME,
  absoluteUrl,
  normalizeSiteUrl,
  ogImageUrl,
  routeGraph,
} from "./src/lib/site.config.mjs";

/**
 * Injects the homepage <head> (title, meta, Open Graph, canonical, JSON-LD)
 * into index.html at build and dev time, replacing the <!--seo-head-->
 * placeholder.
 *
 * Generating these from site.config.mjs rather than hand-writing them in
 * index.html means the runtime useSEO() hook, the static HTML and the sitemap
 * all read from one definition and cannot disagree.
 *
 * scripts/prerender.mjs runs after the build and rewrites this same block per
 * route into dist/<route>/index.html.
 */
function seoHead(siteUrl: string): Plugin {
  return {
    name: "seo-head",
    transformIndexHtml(html: string) {
      const home = ROUTES.find((r) => r.path === "/");
      if (!home) throw new Error("seo-head: no '/' route in site.config.mjs");

      const url = absoluteUrl(siteUrl, "/");
      const ogImage = ogImageUrl(siteUrl);
      const esc = (v: string) =>
        v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

      const head = `<title>${esc(home.title)}</title>
    <meta name="description" content="${esc(home.description)}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <link rel="canonical" href="${esc(url)}" />

    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${esc(SITE_NAME)}" />
    <meta property="og:title" content="${esc(home.title)}" />
    <meta property="og:description" content="${esc(home.description)}" />
    <meta property="og:url" content="${esc(url)}" />
    <meta property="og:image" content="${esc(ogImage)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(SITE_NAME)} — Web developer for small business websites &amp; web apps" />
    <meta property="og:locale" content="en_GB" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(home.title)}" />
    <meta name="twitter:description" content="${esc(home.description)}" />
    <meta name="twitter:image" content="${esc(ogImage)}" />
    <meta name="twitter:image:alt" content="${esc(SITE_NAME)} — Web developer for small business websites &amp; web apps" />

    <script type="application/ld+json">${JSON.stringify(
      routeGraph(siteUrl, home)
    ).replace(/</g, "\\u003c")}</script>`;

      // Google Analytics. Production builds only, so `npm run dev` never
      // sends hits into the real property.

      // Replacer functions: `head` embeds JSON-LD containing price strings, and
      // in a string replacement "$&", "$`", "$'" and "$$" are special even
      // when the search pattern is a plain string rather than a regex.
      return html.replace("<!--seo-head-->", () => head);
    },
  };
}

/**
 * Serves `virtual:blog-index`: every post in src/data/blogs.ts without its
 * body, plus the word count and read time derived from that body.
 *
 * blogs.ts holds the full text of every article (~630 KB of source). Anything
 * that imported it for a title or a count — the homepage stats and latest-posts
 * widget, the geo hubs, and seo.ts, which every page imports — shipped all of
 * that text to every visitor: about 60% of what was a ~1 MB main bundle, and a
 * large part of why mobile took ~7 s to become interactive.
 *
 * The index is computed here, at build and dev time, from the same file and
 * the same wordCountOf()/readTimeOf() the article page uses, so nothing is
 * hand-copied and nothing can drift. Only the article page imports blogs.ts
 * itself, and it is code-split (see src/lib/page-routes.tsx), so the full text
 * now loads only where it is read.
 */
function blogIndex(): Plugin {
  const id = "virtual:blog-index";
  const resolvedId = `\0${id}`;
  const source = path.resolve(__dirname, "src/data/blogs.ts");

  return {
    name: "blog-index",
    resolveId: (request) => (request === id ? resolvedId : undefined),
    async load(loadId) {
      if (loadId !== resolvedId) return;
      this.addWatchFile(source);
      // blogs.ts imports nothing, so a plain TS→JS transform is enough to
      // evaluate it in Node — no bundling, no temp file.
      const { code } = await transformWithEsbuild(await readFile(source, "utf8"), source, {
        format: "esm",
      });
      const blogs: typeof import("./src/data/blogs") = await import(
        `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`
      );
      const index = blogs.BLOG_POSTS.map((post) => {
        const { content: _body, readTime: _override, ...meta } = post;
        return { ...meta, wordCount: blogs.wordCountOf(post), readTime: blogs.readTimeOf(post) };
      });
      return `export default ${JSON.stringify(index)};`;
    },
    // Dev server: editing a post re-derives the index instead of serving the
    // titles and read times from when the server started.
    handleHotUpdate({ file, server, modules }) {
      if (path.resolve(file) !== source) return;
      const mod = server.moduleGraph.getModuleById(resolvedId);
      if (!mod) return;
      server.moduleGraph.invalidateModule(mod);
      return [...modules, mod];
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode, command, isSsrBuild }) => {
  const siteUrl = normalizeSiteUrl(process.env.VITE_SITE_URL);

  return {
    server: {
      host: "::",
      port: 8080,
    },
    plugins: [
      react(),
      seoHead(siteUrl),
      blogIndex(),
      mode === "development" && componentTagger(),
    ].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    build: {
      // Client build only. scripts/prerender.mjs reads it to add
      // <link rel="modulepreload"> for each page's own chunks, so a page's code
      // downloads alongside the main bundle instead of after it. The
      // prerenderer deletes it from dist/ once read — it isn't for the public.
      manifest: !isSsrBuild,
      rollupOptions: {
        output: {
          // Client only. In the SSR build React is an external, and Rollup
          // errors if an external is named in manualChunks.
          manualChunks: isSsrBuild
            ? undefined
            : (id) => {
                // Splits the vendor bundle so a content change doesn't
                // invalidate React for returning visitors. (The same packages
                // the earlier object form pulled in with their dependencies.)
                if (/[\\/]node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|@remix-run[\\/]router)[\\/]/.test(id)) {
                  return "react";
                }
                // Pages are code-split (src/lib/page-routes.tsx), so every icon
                // shared by a different set of pages became its own ~400-byte
                // chunk — 15 of the homepage's 29 requests. One chunk instead.
                if (/[\\/]node_modules[\\/]lucide-react[\\/]/.test(id)) {
                  return "icons";
                }
              },
        },
      },
    },
  };
});
