import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { boot } from "./lib/boot";
import { preloadRoute } from "./lib/page-routes";

const container = document.getElementById("root")!;

// Prerendered routes ship server-rendered markup inside #root, so hydrate it
// rather than throwing it away and re-rendering from scratch — that preserves
// the already-painted content and avoids a flash of empty page.
// Routes without prerendered markup (404, admin, API-created projects) still
// mount normally.
if (container.hasChildNodes()) {
  // Pages are code-split, and hydration has to render exactly what the
  // prerenderer rendered — so the current page's chunk loads first. The
  // prerendered HTML modulepreloads it, so this is normally already in flight.
  // If it fails, the static page stays as it is: fully readable, and its links
  // still work as ordinary page loads.
  preloadRoute(window.location.pathname).then(
    () => hydrateRoot(container, <App />),
    () => {}
  );
} else {
  createRoot(container).render(<App />);
}

// Start loading a page's chunk when a visitor points at, touches or tabs to a
// link to it, so in-app navigation rarely has to wait for a download.
const prefetch = (event: Event) => {
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!(link instanceof HTMLAnchorElement) || link.origin !== window.location.origin) return;
  preloadRoute(link.pathname).catch(() => {});
};
for (const type of ["pointerover", "touchstart", "focusin"]) {
  document.addEventListener(type, prefetch, { capture: true, passive: true });
}

// Font activation + deferred analytics (see src/lib/boot.ts).
boot();
