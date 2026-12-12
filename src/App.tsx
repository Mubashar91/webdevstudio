import { lazy, Suspense, useEffect, useState } from "react";
import type { PropsWithChildren } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ScrollToTop } from "./components/ScrollToTop";

// ── Public routes: code-split, but prerender-safe ──
// Each page is its own chunk that renders synchronously once loaded — not
// React.lazy, which renderToString cannot resolve. How the prerenderer and the
// first client render make sure a page is loaded before it renders is
// explained in src/lib/page-routes.tsx.
import { PAGE_ROUTES } from "./lib/page-routes";

// ── Admin routes: code-split ──
// Never prerendered, never indexed, and only ever loaded by one person. Keeping
// them out of the main chunk removes their forms, tables and query/validation
// dependencies from the bundle every public visitor downloads.
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminSignup = lazy(() => import("./pages/admin/AdminSignup"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminProjects = lazy(() => import("./pages/admin/AdminProjects"));
const AdminCreateProject = lazy(() => import("./pages/admin/AdminCreateProject"));
const AdminEditProject = lazy(() => import("./pages/admin/AdminEditProject"));
const AdminRequirements = lazy(() => import("./pages/admin/AdminRequirements"));
const AdminRequirementDetail = lazy(() => import("./pages/admin/AdminRequirementDetail"));

const AdminFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground">
    Loading…
  </div>
);

/**
 * Route table without a Router, so the client can wrap it in BrowserRouter and
 * the prerenderer in StaticRouter.
 */
export const AppRoutes = () => (
  <Routes>
    {/* Public pages, including the "*" catch-all — add new pages to
        PAGE_ROUTES in src/lib/page-routes.tsx, not here. */}
    {PAGE_ROUTES.map(({ path, page: Page }) => (
      <Route key={path} path={path} element={<Page />} />
    ))}

    {/* Admin auth (no layout) */}
    <Route
      path="/admin/login"
      element={<Suspense fallback={<AdminFallback />}><AdminLogin /></Suspense>}
    />
    <Route
      path="/admin/signup"
      element={<Suspense fallback={<AdminFallback />}><AdminSignup /></Suspense>}
    />

    {/* Admin layout with nested routes */}
    <Route
      path="/admin"
      element={<Suspense fallback={<AdminFallback />}><AdminLayout /></Suspense>}
    >
      <Route index element={<AdminDashboard />} />
      <Route path="projects" element={<AdminProjects />} />
      <Route path="projects/new" element={<AdminCreateProject />} />
      <Route path="projects/:id/edit" element={<AdminEditProject />} />
      <Route path="requirements" element={<AdminRequirements />} />
      <Route path="requirements/:id" element={<AdminRequirementDetail />} />
    </Route>
  </Routes>
);

function AppNotifications() {
  // The prerender and the initial browser render both omit the notification
  // containers. Mount them after React has attached to the existing page.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;
  return (
    <>
      <Toaster />
      <Sonner />
    </>
  );
}

export const AppProviders = ({ children }: PropsWithChildren) => {
  const queryClient = new QueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {children}
        <AppNotifications />
      </TooltipProvider>
    </QueryClientProvider>
  );
};

const App = () => (
  <AppProviders>
    <BrowserRouter>
      <ScrollToTop />
      <AppRoutes />
    </BrowserRouter>
  </AppProviders>
);

export default App;
