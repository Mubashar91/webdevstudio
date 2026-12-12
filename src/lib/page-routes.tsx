import { useEffect, useState, type ComponentType } from "react";
import { matchPath } from "react-router-dom";
import { Navigation } from "@/components/Navigation";

/**
 * Public pages, each in its own chunk.
 *
 * Every page used to be imported eagerly into one bundle, so a visitor to the
 * homepage downloaded the code for all nineteen pages — PageSpeed reported
 * ~179 KB of it as unused JavaScript on mobile. They are code-split now, but
 * NOT with React.lazy: renderToString cannot resolve a lazy boundary, so a
 * lazy page would prerender its fallback instead of its content (the reason
 * App.tsx imported everything eagerly in the first place).
 *
 * Instead each page renders synchronously once its module has loaded, and
 * nothing renders before then:
 *   - prerender: scripts/prerender.mjs awaits preloadAllPages() before it
 *     renders anything, and rendering an unloaded page throws, so a missed
 *     preload fails the build instead of shipping a blank body;
 *   - first load: main.tsx awaits preloadRoute() for the current URL before
 *     hydrating, so the client's first render matches the static HTML exactly;
 *   - in-app navigation: the page loads on demand behind PageFallback, and
 *     main.tsx starts that load when a visitor points at or focuses a link.
 *
 * The prerenderer also adds <link rel="modulepreload"> for each page's chunks
 * (from the Vite manifest, via pageFileFor()), so they download alongside the
 * main bundle rather than after it.
 */

type PageModule = { default: ComponentType };

// Keys look like "../pages/Index.tsx". Only files directly in src/pages — the
// admin pages live in a subfolder and stay React.lazy in App.tsx.
const pageModules = import.meta.glob<PageModule>("../pages/*.tsx");

/** Shown only during in-app navigation, while a page's chunk downloads. */
function PageFallback() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      <main id="main-content" aria-busy="true" className="pt-20" />
    </div>
  );
}

function PageLoadError() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      <main id="main-content" className="container mx-auto px-6 pt-40 pb-32 text-center">
        <h1 className="text-2xl font-bold mb-3">This page didn&apos;t load</h1>
        <p className="text-muted-foreground mb-6">Check your connection and try again.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground"
        >
          Reload the page
        </button>
      </main>
    </div>
  );
}

/**
 * A failed chunk almost always means a deploy replaced it while this tab was
 * open. A full load of the same URL fetches the new HTML and the new chunk
 * names. Once per path per session, so a genuinely offline visitor gets an
 * error message instead of a reload loop.
 */
function reloadOnce(): boolean {
  try {
    const key = `chunk-reload:${window.location.pathname}`;
    if (window.sessionStorage.getItem(key)) return false;
    window.sessionStorage.setItem(key, "1");
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

export type PageComponent = ComponentType & {
  preload: () => Promise<void>;
  /** Source path as the Vite manifest keys it, e.g. "src/pages/Index.tsx". */
  file: string;
};

function page(name: string): PageComponent {
  const key = `../pages/${name}.tsx`;
  const load = pageModules[key];
  if (!load) throw new Error(`page-routes: no page module at src/pages/${name}.tsx`);

  let Loaded: ComponentType | null = null;
  let pending: Promise<void> | null = null;

  const preload = () =>
    (pending ??= load().then(
      (module) => {
        Loaded = module.default;
      },
      (error) => {
        pending = null; // let a later attempt retry
        throw error;
      }
    ));

  function Page() {
    const [status, setStatus] = useState<"ready" | "loading" | "failed">(() =>
      Loaded ? "ready" : "loading"
    );

    useEffect(() => {
      if (Loaded) return;
      let active = true;
      preload().then(
        () => active && setStatus("ready"),
        () => active && !reloadOnce() && setStatus("failed")
      );
      return () => {
        active = false;
      };
    }, []);

    if (Loaded) return <Loaded />;
    if (typeof window === "undefined") {
      throw new Error(
        `page-routes: src/pages/${name}.tsx rendered before it was loaded. ` +
          "The prerenderer must await preloadAllPages() first."
      );
    }
    return status === "failed" ? <PageLoadError /> : <PageFallback />;
  }
  Page.displayName = `Page(${name})`;

  return Object.assign(Page, { preload, file: `src/pages/${name}.tsx` });
}

/** Route table for the public site. The "*" entry must stay last. */
export const PAGE_ROUTES: { path: string; page: PageComponent }[] = [
  { path: "/", page: page("Index") },
  { path: "/projects", page: page("Projects") },
  { path: "/projects/:id", page: page("ProjectDetail") },
  { path: "/blogs", page: page("Blogs") },
  { path: "/blogs/:slug", page: page("BlogDetail") },
  { path: "/about", page: page("About") },
  { path: "/services", page: page("Services") },
  { path: "/services/business-marketing-websites", page: page("BusinessMarketingWebsites") },
  { path: "/services/custom-web-applications", page: page("CustomWebApplications") },
  { path: "/services/dashboards-internal-tools", page: page("DashboardsInternalTools") },
  { path: "/services/performance-core-web-vitals", page: page("PerformanceCoreWebVitals") },
  { path: "/services/website-maintenance", page: page("WebsiteMaintenance") },
  { path: "/contact", page: page("Contact") },
  { path: "/web-development-new-zealand", page: page("WebDevelopmentNewZealand") },
  { path: "/web-development-cyprus", page: page("WebDevelopmentCyprus") },
  { path: "/web-developer-auckland", page: page("WebDeveloperAuckland") },
  { path: "/web-developer-nicosia", page: page("WebDeveloperNicosia") },
  { path: "/web-design-limassol", page: page("WebDesignLimassol") },
  { path: "*", page: page("NotFound") },
];

/** The public page a URL renders, or undefined for admin URLs. */
function routeFor(pathname: string) {
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return undefined;
  return (
    PAGE_ROUTES.find((r) => r.path !== "*" && matchPath(r.path, pathname)) ??
    PAGE_ROUTES[PAGE_ROUTES.length - 1]
  );
}

export function preloadRoute(pathname: string): Promise<void> {
  return routeFor(pathname)?.page.preload() ?? Promise.resolve();
}

export function preloadAllPages(): Promise<void> {
  return Promise.all(PAGE_ROUTES.map((r) => r.page.preload())).then(() => undefined);
}

/** Manifest key of the page module a URL renders — for modulepreload hints. */
export function pageFileFor(pathname: string): string | undefined {
  return routeFor(pathname)?.page.file;
}
