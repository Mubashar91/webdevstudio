import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { INLINE_LINK } from "@/components/home/styles";
import { Button } from "@/components/ui/button";
import { mkNailsBeauty } from "@/data/case-studies/mk-nails-beauty";
import { projectPath } from "@/data/projects";
import { contactAbout } from "@/lib/enquiry";
import { NAV_ALIGNED } from "@/lib/layout";
import { SERVICE_PACKAGES } from "@/lib/seo";

// "US$", not "$": New Zealand visitors read a bare "$900" as NZ dollars.
const facts = [
  `Fixed price from US$${SERVICE_PACKAGES[0].priceFrom}`,
  "Reply within 24h",
  "Invoiced in USD, NZD or EUR",
];

const regionLink = `${INLINE_LINK} whitespace-nowrap`;

export const Hero = () => (
  <section id="hero" aria-labelledby="hero-heading" className="bg-surface-alt">
    <div
      className={`${NAV_ALIGNED} grid items-center gap-10 pb-14 pt-28 sm:pt-32 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14 lg:pb-20 lg:pt-36`}
    >
      <div>
        <p className="mb-4 text-sm font-semibold sm:text-base">
          Web developer for small businesses in <br className="sm:hidden" />
          <Link to="/web-development-new-zealand" className={regionLink}>New Zealand</Link>
          {", "}
          <Link to="/web-development-cyprus" className={regionLink}>Cyprus</Link>
          {" and worldwide"}
        </p>

        {/* The line breaks are fixed, and the size follows the screen so each
            line fits. Left to wrap, the heading gained a line when the web
            font replaced the fallback, and the page jumped. */}
        <h1
          id="hero-heading"
          className="text-[clamp(1.5rem,calc((100vw-3rem)/10.4),3.5rem)] font-extrabold leading-[1.08] tracking-[-0.035em] lg:text-[clamp(2.75rem,4.1vw,3.75rem)]"
        >
          Websites &amp; web apps <br />
          built with you,{" "}
          <span className="text-primary">
            for a <br />
            price agreed upfront.
          </span>
        </h1>

        <p className="mt-5 max-w-[36rem] text-pretty leading-relaxed text-muted-foreground sm:text-lg sm:leading-relaxed">
          Business websites, customer portals and custom apps for service businesses. Fixed scope,
          fixed price, and you own the code, domain and hosting.
        </p>

        <div className="mt-7 flex flex-col items-start gap-3 sm:flex-row">
          <Button asChild size="lg" className="px-5 text-sm font-bold sm:px-6 sm:text-base">
            <Link to="/contact" state={contactAbout("call")}>
              Book a free 30-min call
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-foreground/25 bg-transparent px-5 text-sm font-bold hover:border-foreground/50 sm:px-6 sm:text-base"
          >
            <a href="#projects">See recent work</a>
          </Button>
        </div>

        <ul className="mt-6 flex flex-wrap gap-2">
          {facts.map((fact) => (
            <li
              key={fact}
              className="inline-flex min-h-9 items-center rounded-full border border-border bg-card px-2.5 text-[0.8125rem] font-medium sm:px-3.5 sm:text-sm"
            >
              {fact}
            </li>
          ))}
        </ul>
      </div>

      <Link
        to={projectPath(mkNailsBeauty)}
        aria-labelledby="hero-case-study"
        className="group block min-w-0 rounded-2xl border border-border bg-card p-3 transition-colors hover:border-primary/50 sm:p-4 md:max-w-[42rem] lg:max-w-none"
      >
        <img
          src="/images/mk-nails-beauty/featured-1200.webp"
          srcSet="/images/mk-nails-beauty/featured-640.webp 640w, /images/mk-nails-beauty/featured-1200.webp 1200w"
          sizes="(min-width: 1360px) 536px, (min-width: 1024px) 39vw, (min-width: 768px) 638px, calc(100vw - 5rem)"
          alt="Salon website preview with separate booking buttons for Larnaca and Nicosia"
          width={1200}
          height={665}
          // The homepage's LCP element on mobile: fetch it ahead of
          // everything else rather than at default priority.
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="block h-auto w-full rounded-lg bg-black"
        />
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1 pb-1 pt-4 sm:px-2">
          <div>
            <span className="block text-sm text-muted-foreground">Featured case study</span>
            <span
              id="hero-case-study"
              className="block font-bold leading-tight tracking-tight sm:text-xl"
            >
              {mkNailsBeauty.title}
              <span className="sr-only"> case study</span>
            </span>
          </div>
          <span
            aria-hidden="true"
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-primary underline-offset-4 group-hover:underline"
          >
            View case study
            <ArrowRight className="size-4" />
          </span>
        </div>
      </Link>
    </div>
  </section>
);
