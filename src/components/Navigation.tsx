import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Code2, Menu, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { SkipLink } from "./SkipLink";
import { Button } from "./ui/button";
import { NAV_ALIGNED } from "@/lib/layout";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/projects", label: "Projects" },
  { to: "/blogs", label: "Blog" },
  { to: "/services", label: "Services" },
];
const contactPath = "/contact";

/**
 * "page" on the link's own page, "true" on a page beneath it, so an article
 * keeps Blog highlighted without claiming to be the blog listing.
 */
const currentState = (pathname: string, to: string) => {
  if (pathname === to) return "page";
  return to !== "/" && pathname.startsWith(`${to}/`) ? "true" : undefined;
};

export const Navigation = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => { setOpen(false); }, [pathname]);

  const surface = open
    ? "border-border bg-background"
    : "border-border/70 bg-background/95 backdrop-blur-md";
  const contactColor = "bg-primary text-primary-foreground hover:bg-primary/90";

  return (
    <>
      <SkipLink />
      <nav
        aria-label="Main navigation"
        className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ${surface}`}
      >
        <div className={NAV_ALIGNED}>
          <div className="flex items-center justify-between gap-3 py-3.5">
            <Link
              to="/"
              className="flex shrink-0 items-center gap-2.5 rounded-md font-bold tracking-tight"
            >
              <span className={`flex size-9 items-center justify-center rounded-lg ${contactColor}`}>
                <Code2 aria-hidden="true" className="size-5" />
              </span>
              WebDevStudio
            </Link>

            <div className="hidden items-center gap-1 md:flex lg:gap-3">
              {navLinks.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  aria-current={currentState(pathname, to)}
                  className={`flex min-h-10 items-center rounded-sm px-2.5 text-sm font-semibold transition-colors lg:px-3
                    ${currentState(pathname, to) ? "text-primary underline decoration-2 underline-offset-8" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {label}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link
                to={contactPath}
                aria-current={pathname === contactPath ? "page" : undefined}
                className={`hidden min-h-10 items-center rounded-lg px-4 text-sm font-semibold transition-colors md:inline-flex ${contactColor}`}
              >
                Contact
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="size-11 rounded-lg md:hidden"
                onClick={() => setOpen((wasOpen) => !wasOpen)}
                aria-label="Toggle menu"
                aria-controls="mobile-navigation"
                aria-expanded={open}
              >
                {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
              </Button>
            </div>
          </div>

          {open && (
            <div id="mobile-navigation" className="border-t border-border/70 py-3 md:hidden">
              <div className="flex flex-col gap-0.5">
                {navLinks.map(({ to, label }) => (
                  <Link
                    key={to}
                    to={to}
                    aria-current={currentState(pathname, to)}
                    onClick={() => setOpen(false)}
                    className={`flex min-h-11 items-center rounded-lg px-4 text-sm font-semibold transition-colors
                      ${currentState(pathname, to) ? "bg-primary/10 text-primary" : "hover:bg-muted hover:text-primary"}`}
                  >
                    {label}
                  </Link>
                ))}
                <Link
                  to={contactPath}
                  aria-current={pathname === contactPath ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="mt-2 flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  Contact
                </Link>
              </div>
            </div>
          )}
        </div>
      </nav>
    </>
  );
};
