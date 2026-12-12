/**
 * Post-build step: writes a real HTML file per public route with that route's
 * title, meta, Open Graph tags and Schema.org graph baked into the markup.
 *
 * Why this exists
 * ───────────────
 * The app is a client-rendered SPA, so every <head> tag is injected by
 * useSEO() after React boots. Googlebot renders JS eventually, but the
 * crawlers that matter for winning work do not:
 *
 *   • LinkedIn, Facebook, X, Slack, WhatsApp link previews
 *   • GPTBot, PerplexityBot, ClaudeBot, Bingbot's AI surfaces
 *
 * Before this step they all saw index.html's homepage <head> for every URL,
 * so /services and /contact shared one title and none of the structured data
 * was visible. Now each route ships correct metadata in the raw HTML while
 * React still hydrates and takes over normally.
 *
 * Also emits sitemap.xml from the same route config so the two cannot drift.
 */
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  CONTACT_EMAIL,
  INDEXNOW_KEY,
  ROUTES,
  SITE_NAME,
  absoluteImage,
  absoluteUrl,
  normalizeSiteUrl,
  ogImageSize,
  ogLocaleFor,
  ogImageUrl,
  routeGraph,
} from "../src/lib/site.config.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const distDir = join(__dirname, "..", "dist");
const ssrEntry = join(__dirname, "..", "dist-ssr", "entry-server.js");

const SITE_URL = normalizeSiteUrl(
  process.env.VITE_SITE_URL || process.env.SITE_URL
);

const escapeAttr = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

/** Prevents a "</script>" inside JSON-LD from terminating the script tag. */
const escapeJsonLd = (value) =>
  JSON.stringify(value).replace(/</g, "\\u003c");

/**
 * Injects server-rendered markup into <div id="root"></div>.
 *
 * React hydrates over this on load, so the visible result is unchanged for
 * real users — but a crawler that never runs JS now receives the full page.
 */
function injectBody(html, bodyHtml) {
  const rootPattern = /(<div id="root">)(<\/div>)/;
  if (!rootPattern.test(html)) {
    throw new Error(
      'prerender: could not find <div id="root"></div> in the built HTML.'
    );
  }
  return html.replace(rootPattern, (_m, open, close) => `${open}${bodyHtml}${close}`);
}

/**
 * Replaces the crawler-relevant tags in the built index.html.
 * Everything else (asset links, favicons, fonts) is preserved as-is.
 */
function renderHead(templateHtml, route, extraSchema = []) {
  const url = absoluteUrl(SITE_URL, route.path);
  const ogImage = ogImageUrl(SITE_URL);

  let html = templateHtml;

  // Title. Replacer function for the same reason as below — "$" sequences in
  // dynamic content must never be interpreted as replacement patterns.
  html = html.replace(
    /<title>[\s\S]*?<\/title>/,
    () => `<title>${escapeAttr(route.title)}</title>`
  );

  // Detail pages carry their own cover image and are articles, not the site
  // homepage — sharing a blog post should show that post's image.
  // Absolute, always. Case-study covers are files in /public, so route.image
  // is a site-relative path — and a relative og:image is not a bad preview,
  // it is no preview at all. See absoluteImage().
  const pageImage = absoluteImage(route.image, SITE_URL) || ogImage;
  const pageOgType = route.ogType || "website";

  // Simple name/property meta replacements
  const metaReplacements = [
    [/(<meta\s+name="description"\s+content=")[^"]*(")/, route.description],
    [/(<meta\s+property="og:type"\s+content=")[^"]*(")/, pageOgType],
    [/(<meta\s+property="og:title"\s+content=")[^"]*(")/, route.title],
    [/(<meta\s+property="og:description"\s+content=")[^"]*(")/, route.description],
    [/(<meta\s+property="og:url"\s+content=")[^"]*(")/, url],
    [/(<meta\s+property="og:image"\s+content=")[^"]*(")/, pageImage],
    [/(<meta\s+property="og:locale"\s+content=")[^"]*(")/, ogLocaleFor(route.path)],
    [/(<meta\s+name="twitter:title"\s+content=")[^"]*(")/, route.title],
    [/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/, route.description],
    [/(<meta\s+name="twitter:image"\s+content=")[^"]*(")/, pageImage],
    [/(<link\s+rel="canonical"\s+href=")[^"]*(")/, url],
  ];

  for (const [pattern, value] of metaReplacements) {
    if (!pattern.test(html)) {
      throw new Error(
        `prerender: index.html is missing the tag matched by ${pattern}. ` +
          `Update scripts/prerender.mjs if you changed the head markup.`
      );
    }
    // Replacer FUNCTION, not a replacement string. With a string, "$" is
    // special: the services description contains "$2,500" and "$1,200", and
    // String.replace read those as backreferences to capture groups 2 and 1,
    // rewriting the description to '..."500, monthly retainers from <meta
    // name="description" content=",200...'. A function receives the groups as
    // arguments, so "$" in the content is never interpreted.
    html = html.replace(pattern, (_match, open, close) =>
      `${open}${escapeAttr(value)}${close}`
    );
  }

  // og:image:width / :height / :alt describe whichever image the tag above
  // now points at, so they have to move with it. They previously did not: the
  // template's 1200×630 and its site-wide alt text stayed put on all 19 detail
  // pages while og:image itself was swapped for a 1200×675 cover.
  //
  // Dimensions are dropped rather than guessed when the URL doesn't carry
  // them — see ogImageSize().
  const size = ogImageSize(pageImage, SITE_URL);
  for (const [prop, value] of [
    ["og:image:width", size && String(size.width)],
    ["og:image:height", size && String(size.height)],
  ]) {
    const pattern = new RegExp(`\\s*<meta\\s+property="${prop}"\\s+content="[^"]*"\\s*/?>`);
    html = html.replace(pattern, () =>
      value ? `\n    <meta property="${prop}" content="${value}" />` : ""
    );
  }

  // A page-specific card needs page-specific alt text; the generic site line
  // only stays correct where the generic site image does.
  if (route.image) {
    for (const attr of ["property", "name"]) {
      const tag = attr === "property" ? "og:image:alt" : "twitter:image:alt";
      html = html.replace(
        new RegExp(`(<meta\\s+${attr}="${tag}"\\s+content=")[^"]*(")`),
        (_m, open, close) => `${open}${escapeAttr(route.title)}${close}`
      );
    }
  }

  // Replace all build-time JSON-LD with this route's single connected graph.
  html = html.replace(
    /\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g,
    ""
  );
  // The graph embeds price copy ("$900", "$2,500"), so this also uses a
  // replacer function — with a string replacement "$&", "$`" and "$'" stay
  // special even when the search pattern is a plain string.
  html = html.replace(
    "</head>",
    () =>
      `  <script type="application/ld+json">${escapeJsonLd(
        routeGraph(SITE_URL, route, extraSchema)
      )}</script>\n  </head>`
  );

  return html;
}

function renderSitemap(allRoutes) {
  const urls = allRoutes
    .map(
      (route) => `  <url>
    <loc>${absoluteUrl(SITE_URL, route.path)}</loc>${
        // lastmod is omitted rather than faked. Stamping every URL with the
        // build date makes the signal meaningless and Google starts ignoring
        // it, so only pages with a real content date carry one.
        route.lastmod ? `\n    <lastmod>${route.lastmod}</lastmod>` : ""
      }
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

/**
 * robots.txt is generated rather than kept static so its Sitemap: line always
 * matches the origin everything else is built with. A hardcoded copy silently
 * pointed at the dead webdevstudio.me host.
 */
function renderRobots() {
  const aiBots = [
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "PerplexityBot",
    "ClaudeBot",
    "Google-Extended",
    "Applebot-Extended",
  ];

  return `# ${SITE_NAME} — ${SITE_URL}

User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/

# ── AI answer engines ──
# Named explicitly so the intent survives future edits to the group above.
${aiBots
  .map((bot) => `User-agent: ${bot}\nAllow: /\nDisallow: /admin\n`)
  .join("\n")}
Sitemap: ${SITE_URL}/sitemap.xml
`;
}

/**
 * llms.txt — a plain-text site summary some AI engines read. Previously this
 * path fell through the SPA catch-all and returned the HTML shell with a 200,
 * which is worse than a 404 because it looks like a valid file.
 *
 * Google Search and AI Overviews do not use llms.txt; this is cheap coverage
 * for the engines that do.
 *
 * Takes `dynamicRoutes` (blog posts + case studies) as well as the static
 * ROUTES — a GEO audit found this listing only the 8 top-level pages, which
 * left out exactly the passages an LLM summarizer would want to cite directly
 * (case-study problem/approach narratives, dated blog posts with specific
 * claims). Both index pages stay listed too, for readers who want the full list.
 */
function renderLlmsTxt(dynamicRoutes) {
  const lines = ROUTES.map(
    (r) => `- [${r.title.split("|")[0].trim()}](${absoluteUrl(SITE_URL, r.path)}): ${r.description}`
  ).join("\n");

  const articleLines = dynamicRoutes
    .filter((r) => r.path.startsWith("/blogs/"))
    .map((r) => `- [${r.title.split("|")[0].trim()}](${absoluteUrl(SITE_URL, r.path)}): ${r.description}`)
    .join("\n");

  const caseStudyLines = dynamicRoutes
    .filter((r) => r.path.startsWith("/projects/"))
    .map((r) => `- [${r.title.split("|")[0].trim()}](${absoluteUrl(SITE_URL, r.path)}): ${r.description}`)
    .join("\n");

  return `# ${SITE_NAME}

> React, TypeScript and MERN stack web development for businesses worldwide.
> Led by Muhammad Mubashar Shahzad. Remote delivery, fixed-price projects.

## Pages

${lines}

## Articles

${articleLines}

## Case Studies

${caseStudyLines}

## Contact

- Email: ${CONTACT_EMAIL}
- Quote requests: ${absoluteUrl(SITE_URL, "/contact")}
`;
}

/**
 * Rewrites the robots meta, and fails the build if the tag isn't there.
 *
 * A silent no-op here is the failure mode that matters: both callers below rely
 * on this to make a 200-status page non-indexable, so a missed match would ship
 * an indexable blank page without any signal that it had.
 */
/**
 * The client build's Vite manifest (build.manifest in vite.config.ts), or null
 * when this script is re-run on its own after an earlier run deleted it — the
 * pages are still correct then, just without the preload hints.
 */
async function readManifest() {
  try {
    return JSON.parse(await readFile(join(distDir, ".vite", "manifest.json"), "utf8"));
  } catch {
    console.warn("  ! no dist/.vite/manifest.json — skipping modulepreload hints (run the full build)");
    return null;
  }
}

/**
 * Adds <link rel="modulepreload"> for a page's own chunk and the chunks it
 * imports.
 *
 * Pages are code-split, and the client loads the current page's chunk before
 * hydrating (src/main.tsx). Without these hints that request would wait until
 * the main bundle had downloaded and run — a second round trip on every first
 * visit. Chunks the entry already loads (index.html modulepreloads them) are
 * skipped, as is the entry itself.
 */
function injectPagePreloads(html, manifest, pageFile) {
  if (!manifest || !pageFile) return html;
  if (!manifest[pageFile]) {
    throw new Error(
      `prerender: ${pageFile} is not in the Vite manifest — a page in ` +
        "src/lib/page-routes.tsx no longer matches a built chunk."
    );
  }

  const seen = new Set(["index.html", ...(manifest["index.html"]?.imports ?? [])]);
  const scripts = [];
  const styles = [];
  const visit = (key) => {
    if (seen.has(key) || !manifest[key]) return;
    seen.add(key);
    const chunk = manifest[key];
    scripts.push(chunk.file);
    styles.push(...(chunk.css ?? []));
    (chunk.imports ?? []).forEach(visit);
  };
  visit(pageFile);

  const tags = [
    ...styles.map((file) => `<link rel="stylesheet" crossorigin href="/${file}">`),
    ...scripts.map((file) => `<link rel="modulepreload" crossorigin href="/${file}">`),
  ].join("\n    ");
  return html.replace("</head>", () => `    ${tags}\n  </head>`);
}

function setRobots(html, value) {
  const pattern = /(<meta\s+name="robots"\s+content=")[^"]*(")/;
  if (!pattern.test(html)) {
    throw new Error(
      'prerender: no <meta name="robots"> tag to rewrite. The noindex on ' +
        "404.html and spa.html depends on it — check seoHead() in vite.config.ts."
    );
  }
  return html.replace(pattern, (_m, open, close) => `${open}${value}${close}`);
}

/**
 * A real 404 page. Vercel serves dist/404.html for paths that match no file
 * and no rewrite, which — combined with the narrowed rewrite rules in
 * vercel.json — replaces the soft-200 that previously served the full
 * homepage (including its canonical and JSON-LD) for every bad URL.
 */
function render404(template) {
  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, () => "<title>Page not found | " + SITE_NAME + "</title>");
  html = setRobots(html, "noindex, follow");
  // A 404 must not assert a canonical URL or carry the homepage entity graph.
  html = html.replace(/\s*<link rel="canonical"[^>]*>/g, "");
  html = html.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");
  return html;
}

/**
 * A content-free SPA shell: no body markup, no canonical, no JSON-LD, and
 * `noindex`.
 *
 * Served only for URLs with no prerendered file — an admin route, or a project
 * created through the API after this build. Vercel applies `rewrites` after the
 * filesystem check, so no real prerendered page ever reaches it.
 *
 * The `noindex` is the important part. That rewrite cannot tell a genuine
 * API-created project from a fuzzed URL: both miss the filesystem and both get
 * this shell with a 200. Without `noindex`, every invalid /projects/<anything>
 * was an indexable 200 carrying a blank body — a soft-404 duplicate-content
 * trap, and the exact response GPTBot/ClaudeBot/PerplexityBot received. A real
 * API project loses nothing here: it isn't in the sitemap either, because it
 * didn't exist at build time. Rebuild and it gets a prerendered, indexable page.
 *
 * /blogs/:slug deliberately has NO such rewrite any more. Every post is static
 * data and therefore prerendered, so an unmatched blog slug now falls through
 * to Vercel's 404.html handling and returns a real HTTP 404.
 */
function renderShell(template) {
  let html = setRobots(template, "noindex, follow");
  html = html.replace(/\s*<link rel="canonical"[^>]*>/g, "");
  html = html.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");
  return html;
}

/**
 * Fails the build when a case study has a slug but no 301 from its old
 * /projects/<id> URL.
 *
 * The pre-slug URLs are indexed and linked from outside the site, and Vercel
 * resolves `redirects` before the filesystem — so the redirect is the only
 * thing standing between an old link and a 404. Keeping the check here means
 * the data and vercel.json cannot drift apart silently.
 */
/**
 * Fails the build when a prerendered page links to an internal path that
 * doesn't exist.
 *
 * A 2026-08-13 audit found two inline "related reading" links pointing at
 * posts that were referenced before they were written —
 * /blogs/web-developer-contract-checklist and
 * /blogs/customer-portal-development-cost — both shipping as real 404s inside
 * body copy. Nothing in the pipeline noticed, and at the current publishing
 * pace nothing would have noticed the next one either.
 *
 * Checked against the rendered HTML rather than the source data, so it catches
 * a bad href wherever it comes from — a blog body, a case study, a component.
 * Legacy /projects/<id> paths are valid targets: vercel.json 301s them, and
 * assertLegacyRedirects() above proves those redirects exist.
 */
function assertInternalLinks(linksByRoute, validPaths) {
  const broken = [];

  for (const [routePath, hrefs] of linksByRoute) {
    for (const href of hrefs) {
      // Strip query/hash: /blogs/x#faq resolves to /blogs/x.
      const path = href.split(/[?#]/)[0].replace(/\/$/, "") || "/";
      if (!validPaths.has(path)) broken.push({ from: routePath, href });
    }
  }

  if (broken.length > 0) {
    const detail = broken
      .map(({ from, href }) => `    ${from}  →  ${href}`)
      .join("\n");
    throw new Error(
      `prerender: ${broken.length} internal link(s) point to paths that don't exist:\n${detail}\n` +
        `  Either publish the target, or repoint the link. See assertInternalLinks().`
    );
  }
}

async function assertLegacyRedirects(pairs) {
  if (!pairs?.length) return;

  const configPath = join(__dirname, "..", "vercel.json");
  const config = JSON.parse(await readFile(configPath, "utf8"));
  const redirects = config.redirects ?? [];

  const missing = pairs.filter(
    ({ from, to }) =>
      !redirects.some(
        (r) => r.source === from && r.destination === to && r.permanent === true
      )
  );

  if (missing.length) {
    throw new Error(
      `prerender: vercel.json is missing a permanent redirect for:\n` +
        missing.map(({ from, to }) => `    ${from} → ${to}`).join("\n") +
        `\n  Add them to the "redirects" array, or the old URLs will 404.`
    );
  }

  console.log(`  ✓ vercel.json 301s (${pairs.length} legacy project URLs)`);
}

/**
 * Prints the case-study fields that are still `null`.
 *
 * Deliberately a report and not an error: these are facts only the person who
 * built the project has — a completion date, what actually shipped, which part
 * of a three-person build was theirs. The build cannot supply them and must
 * not invent them, so the job here is to keep them from going quiet.
 */
function reportPendingCaseStudyInputs(pending) {
  if (!pending?.length) {
    console.log("\nprerender: all case studies complete — no owner inputs pending.");
    return;
  }

  console.log("\n──────────────────────────────────────────────────────────");
  console.log("  Case studies waiting on facts only you can supply:");
  for (const { path, missing } of pending) {
    console.log(`\n  ${path}`);
    for (const field of missing) console.log(`      · ${field}`);
  }
  console.log("\n  These sections don't render while empty — the pages ship");
  console.log("  without them rather than with filler.");
  console.log("──────────────────────────────────────────────────────────");
}

async function main() {
  let template;
  try {
    template = await readFile(join(distDir, "index.html"), "utf8");
  } catch {
    console.error(
      "prerender: dist/index.html not found — run `vite build` first."
    );
    process.exit(1);
  }

  let render,
    DYNAMIC_ROUTES,
    DERIVED_LASTMOD,
    pageSchema,
    LEGACY_PROJECT_REDIRECTS,
    PENDING_CASE_STUDY_INPUTS,
    preloadAllPages,
    pageFileFor;
  try {
    ({
      render,
      DYNAMIC_ROUTES,
      DERIVED_LASTMOD,
      pageSchema,
      LEGACY_PROJECT_REDIRECTS,
      PENDING_CASE_STUDY_INPUTS,
      preloadAllPages,
      pageFileFor,
    } = await import(pathToFileURL(ssrEntry).href));
  } catch (err) {
    console.error(
      "prerender: could not load dist-ssr/entry-server.js — run `npm run build:ssr` first.\n",
      err.message
    );
    process.exit(1);
  }

  // Pages are code-split and render only once their module has loaded — see
  // src/lib/page-routes.tsx. Rendering one before this resolves throws.
  await preloadAllPages();
  const manifest = await readManifest();

  // Blog posts and project case studies are prerendered too. Without them the
  // SPA rewrite served index.html — the prerendered homepage — for every
  // detail URL, canonical included.
  //
  // DERIVED_LASTMOD overrides the hand-written dates for routes whose real
  // freshness lives in another module — /blogs is exactly as recent as its
  // newest post, and the hand-maintained value had drifted ten days behind.
  const staticRoutes = ROUTES.map((route) =>
    DERIVED_LASTMOD?.[route.path]
      ? { ...route, lastmod: DERIVED_LASTMOD[route.path] }
      : route
  );
  const allRoutes = [...staticRoutes, ...DYNAMIC_ROUTES];
  const schemaByPath = pageSchema(SITE_URL);

  await assertLegacyRedirects(LEGACY_PROJECT_REDIRECTS);

  // Every internal href found in a rendered body, checked after the loop —
  // see assertInternalLinks().
  const linksByRoute = new Map();
  const validPaths = new Set([
    ...allRoutes.map((r) => r.path),
    ...LEGACY_PROJECT_REDIRECTS.map((r) => r.from),
  ]);

  for (const route of allRoutes) {
    let html = renderHead(template, route, schemaByPath[route.path] ?? []);
    html = injectPagePreloads(html, manifest, pageFileFor(route.path));

    // Server-render the route's markup into the root div. A failure here is
    // fatal rather than silently falling back to an empty body — shipping a
    // blank page to crawlers is the exact regression this step prevents.
    const body = render(route.path);
    if (!body || body.length < 500) {
      throw new Error(
        `prerender: ${route.path} rendered only ${body?.length ?? 0} chars of HTML. ` +
          `Expected a full page — check for a render-time error in that route.`
      );
    }
    html = injectBody(html, body);

    // Site-internal page links only: absolute "/..." hrefs, excluding "//host"
    // protocol-relative URLs and asset paths that aren't routes.
    linksByRoute.set(
      route.path,
      [...new Set([...body.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]))]
        .filter((href) => !href.startsWith("//") && !/\.[a-z0-9]+$/i.test(href))
    );

    // "/" overwrites dist/index.html; every other route becomes
    // dist/<path>/index.html, which static hosts serve directly.
    const outPath =
      route.path === "/"
        ? join(distDir, "index.html")
        : join(distDir, route.path.replace(/^\//, ""), "index.html");

    await mkdir(dirname(outPath), { recursive: true });
    await writeFile(outPath, html, "utf8");
    console.log(
      `  ✓ ${route.path.padEnd(32)} → ${outPath.replace(distDir, "dist")}  (${(
        body.length / 1024
      ).toFixed(0)} KB body)`
    );
  }

  assertInternalLinks(linksByRoute, validPaths);
  console.log(
    `  ✓ internal links (${[...linksByRoute.values()].flat().length} checked, 0 broken)`
  );

  // Read above for the preload hints; nothing on the live site uses it, and it
  // lists every source path in the project.
  await rm(join(distDir, ".vite"), { recursive: true, force: true });

  await writeFile(join(distDir, "404.html"), render404(template), "utf8");
  console.log("  ✓ 404.html");

  // Neutral shell for detail URLs that have no prerendered file — e.g. a
  // project created through the admin API after this build. Pointing the
  // fallback rewrite at index.html would serve the homepage's content and
  // canonical for those URLs; this shell asserts neither and lets the
  // client-side useSEO hook populate the head.
  await writeFile(join(distDir, "spa.html"), renderShell(template), "utf8");
  console.log("  ✓ spa.html (fallback for un-prerendered detail routes)");

  await writeFile(join(distDir, "sitemap.xml"), renderSitemap(allRoutes), "utf8");
  console.log(
    `  ✓ sitemap.xml (${allRoutes.length} URLs — ${ROUTES.length} static, ${DYNAMIC_ROUTES.length} detail)`
  );

  await writeFile(join(distDir, "robots.txt"), renderRobots(), "utf8");
  console.log("  ✓ robots.txt");

  await writeFile(join(distDir, "llms.txt"), renderLlmsTxt(DYNAMIC_ROUTES), "utf8");
  console.log("  ✓ llms.txt");

  // IndexNow ownership key. Must be reachable at the site root for Bing to
  // accept URL submissions; see scripts/indexnow.mjs.
  if (INDEXNOW_KEY) {
    await writeFile(join(distDir, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY, "utf8");
    console.log(`  ✓ ${INDEXNOW_KEY}.txt (IndexNow key)`);
  }

  console.log(`\nprerender: ${SITE_NAME} — ${ROUTES.length} routes at ${SITE_URL}`);

  reportPendingCaseStudyInputs(PENDING_CASE_STUDY_INPUTS);
}

main().catch((err) => {
  console.error("prerender failed:", err);
  process.exit(1);
});
