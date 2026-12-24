import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { mkNailsBeauty } from "@/data/case-studies/mk-nails-beauty";
import { projectPath } from "@/data/projects";
import { contactAbout } from "@/lib/enquiry";
import { NAV_ALIGNED } from "@/lib/layout";
import { FOUNDER_NAME } from "@/lib/site.config.mjs";

const cityLinks = [
  { to: "/web-developer-auckland", label: "Auckland" },
  { to: "/web-developer-nicosia", label: "Nicosia" },
  { to: "/web-design-limassol", label: "Limassol" },
];

const regionLinkClass =
  "inline-flex min-h-11 items-center text-white/85 underline decoration-white/30 underline-offset-4 hover:text-white hover:decoration-white focus-visible:ring-offset-surface-deep";

export const Hero = () => (
  <section id="hero" aria-labelledby="hero-heading" className="bg-surface-deep text-white">
    <div className={`${NAV_ALIGNED} pb-4 pt-28 sm:pt-32 lg:pt-36`}>
      <div className="mx-auto max-w-7xl">
        <div className="grid items-center gap-9 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12 xl:gap-16">
          <div>
            <p className="mb-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-white/65 sm:mb-6">
              <span className="font-semibold text-white">{FOUNDER_NAME}</span>{" "}
              <span>Independent web developer</span>
            </p>

            <h1
              id="hero-heading"
              className="text-[clamp(2.5rem,6.8vw,4.4rem)] font-extrabold leading-[1.08] tracking-[-0.055em] lg:text-[clamp(2.75rem,4.4vw,4.4rem)]"
            >
              {/* Below sm, "web apps" always gets its own line. At ~412px the
                  line sits within 2% of the column width: the metric-matched
                  fallback font fit it on one line and Plus Jakarta Sans did
                  not, so the font swap added a line and pushed the case-study
                  card down — the homepage's whole mobile CLS (0.17). A fixed
                  break makes both fonts wrap the same way. */}
              <span className="block">
                Websites &amp;{" "}
                <span className="block whitespace-nowrap sm:inline">web apps</span>
              </span>{" "}
              <span className="block text-deep-accent">built with you.</span>
            </h1>

            <p className="mt-5 max-w-[32rem] leading-relaxed text-white/75 sm:text-lg lg:mt-6">
              I build business websites, customer portals and custom apps.
              You work with me directly, with the scope and price agreed upfront.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 lg:mt-8">
              <Button
                asChild
                size="lg"
                className="rounded-lg bg-deep-accent px-4 text-sm font-bold text-slate-950 shadow-none hover:bg-deep-accent/90 focus-visible:ring-offset-surface-deep sm:px-5"
              >
                <Link to="/contact" state={contactAbout("call")}>
                  Book a free 30-min call
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <a
                href="#projects"
                className="inline-flex min-h-12 items-center rounded-lg text-sm font-semibold text-white underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white focus-visible:ring-offset-surface-deep sm:border sm:border-white/25 sm:px-4 sm:no-underline sm:hover:border-white/45 sm:hover:bg-white/6"
              >
                See recent work
              </a>
            </div>
          </div>

          <Link
            to={projectPath(mkNailsBeauty)}
            aria-labelledby="hero-case-study"
            className="group block min-w-0 overflow-hidden rounded-2xl border border-white/15 bg-white/[0.04] transition-colors hover:border-white/35 hover:bg-white/[0.07] focus-visible:ring-offset-surface-deep md:max-w-[42rem] lg:max-w-none"
          >
            <img
              src="/images/mk-nails-beauty/featured-1200.webp"
              srcSet="/images/mk-nails-beauty/featured-640.webp 640w, /images/mk-nails-beauty/featured-1200.webp 1200w"
              sizes="(min-width: 1400px) 566px, (min-width: 1024px) 43vw, (min-width: 768px) 672px, calc(100vw - 3rem)"
              alt="Salon website preview with separate booking buttons for Larnaca and Nicosia"
              width={1200}
              height={665}
              // The homepage's LCP element on mobile: fetch it ahead of
              // everything else rather than at default priority.
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="block h-auto w-full bg-black"
            />
            <div className="flex items-center justify-between gap-4 border-t border-white/10 p-4 sm:px-5 sm:py-3.5">
              <div>
                <span className="mb-1 block text-xs font-semibold text-white/70">Featured client project</span>
                <span
                  id="hero-case-study"
                  className="block text-lg font-bold leading-tight tracking-tight group-hover:underline group-hover:underline-offset-4 sm:text-xl"
                >
                  {mkNailsBeauty.title}
                  <span className="sr-only"> case study</span>
                </span>
              </div>
              <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/20 text-deep-accent transition-colors group-hover:border-deep-accent group-hover:bg-deep-accent group-hover:text-slate-950">
                <ArrowUpRight className="size-5" />
              </span>
            </div>
          </Link>
        </div>

        <div className="mt-8 flex flex-wrap justify-between gap-x-8 border-t border-white/15 pt-1 text-sm text-white/70 lg:mt-12">
          <p>
            Web development in{" "}
            <Link to="/web-development-new-zealand" className={regionLinkClass}>New Zealand</Link>
            {", "}
            <Link to="/web-development-cyprus" className={regionLinkClass}>Cyprus</Link>
            {" and worldwide."}
          </p>
          <ul aria-label="City pages" className="flex flex-wrap gap-x-5">
            {cityLinks.map(({ to, label }) => (
              <li key={to}>
                <Link to={to} className={regionLinkClass}>{label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  </section>
);
