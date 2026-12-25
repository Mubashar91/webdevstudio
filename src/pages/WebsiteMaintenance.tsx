import { AlertTriangle, ArrowRight, Check, Minus, ShieldCheck, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Footer } from "@/components/Footer";
import { HEADING, INLINE_LINK, WHITE_BUTTON } from "@/components/home/styles";
import { MaintenancePlans } from "@/components/MaintenancePlans";
import { Navigation } from "@/components/Navigation";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useSEO } from "@/hooks/use-seo";
import { contactAbout } from "@/lib/enquiry";
import { NAV_ALIGNED } from "@/lib/layout";
import {
  breadcrumbNodeFor,
  canonicalPath,
  faqNodeFor,
  maintenanceServiceNodeFor,
  pageGraph,
  routeMeta,
} from "@/lib/seo";
import {
  MAINTENANCE_CLIENT_CAP,
  MAINTENANCE_FAQS,
  MAINTENANCE_HOURLY,
  MAINTENANCE_PLANS,
} from "@/lib/site.config.mjs";

const meta = routeMeta("/services/website-maintenance")!;

/** The point itself, then the rest of the sentence. */
type Point = [point: string, detail?: string];

/** Shared by every tier — the rows of the plans table, spelled out. */
const CORE_INCLUSIONS: Point[] = [
  ["Platform, theme and plugin updates", " — applied to a staging copy first, never straight to your live site"],
  ["Off-site backups", ", daily, retained 30 days, stored somewhere other than your server"],
  ["A tested restore", " — I restore one before it's ever needed, not on the day you need it"],
  ["Uptime monitoring", " that alerts a person, not a dashboard nobody reads"],
  ["Security scanning and malware monitoring"],
  ["SSL renewal and expiry monitoring"],
  ["A monthly report", " of what was actually done"],
];

/**
 * Stated as plainly as the inclusions.
 *
 * Every competitor page lists what you get and goes quiet on the rest, which
 * is why "I thought that was included" is the usual first argument in a
 * maintenance relationship. Naming the boundary is worth more than another
 * feature bullet.
 */
const EXCLUSIONS: Point[] = [
  ["New features or pages beyond the included hours", " — quoted separately as small projects"],
  ["Redesigns"],
  ["SEO and content writing", " — that's growth spend, not maintenance"],
  ["Paid plugin and theme licences", " — billed to you at cost"],
  ["Recovery of a site that's already compromised", " — quoted separately once I've seen the damage"],
];

const STEPS = [
  {
    title: "Free health check",
    body: "Send me your URL. I'll tell you what's outdated, what's exposed, and whether you need a plan at all.",
  },
  {
    title: "Pick a tier, or don't",
    body: "If you don't need one, I'll say so.",
  },
  {
    title: "Access setup",
    body: "Hosting, CMS and domain stay in your name. I get access; you keep ownership.",
  },
  {
    title: "Monthly work and a report",
    body: "You see what was done, not just an invoice.",
  },
];

const WORTH_PAYING_WHEN: Point[] = [
  ["you're on WordPress or anything plugin-based"],
  ["the site takes bookings or payments"],
  ["you'd lose money from a day of downtime"],
  ["or nobody currently knows whether backups exist."],
];

const REASONS: Point[] = [
  ["You deal with the developer", ", not an account manager relaying messages"],
  ["Fixed monthly price agreed up front", " — no hourly meter, no surprise invoices"],
  ["You own everything", " — code, domain, hosting, in your name from day one"],
  ["No lock-in.", " If you leave, you take everything with you and I'll help with the handover"],
];

/** Heading on the left, content on the right; stacked below lg. */
const SPLIT = "grid gap-x-14 gap-y-7 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]";

const PointList = ({
  icon: Icon,
  iconClass = "text-primary",
  points,
  className = "",
}: {
  icon: LucideIcon;
  iconClass?: string;
  points: Point[];
  className?: string;
}) => (
  <ul className={`border-t-2 border-foreground/80 ${className}`}>
    {points.map(([point, detail]) => (
      <li key={point} className="flex gap-3 border-b border-border py-3.5 leading-relaxed">
        <Icon aria-hidden="true" className={`mt-1 size-[1.125rem] shrink-0 ${iconClass}`} />
        <span className="text-pretty text-muted-foreground">
          <span className="font-semibold text-foreground">{point}</span>
          {detail}
        </span>
      </li>
    ))}
  </ul>
);

const WebsiteMaintenance = () => {
  useSEO({
    title: meta.title,
    description: meta.description,
    canonical: canonicalPath("/services/website-maintenance"),
    structuredData: pageGraph("/services/website-maintenance", [
      maintenanceServiceNodeFor(),
      faqNodeFor(MAINTENANCE_FAQS),
      breadcrumbNodeFor([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        { name: "Website Maintenance", path: "/services/website-maintenance" },
      ]),
    ]),
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      {/* The padding is the height of the fixed menu, so the dark bar starts
          right under it with no gap. */}
      <main id="main-content" className="pt-[4.5625rem] md:pt-[4.3125rem]">
        {/* Someone searching "my website is sending spam" is not comparing
            plans — they need it to stop. So this comes before everything. */}
        <section
          aria-labelledby="emergency"
          className="bg-surface-deep text-white dark:border-b dark:border-border"
        >
          <div className={`${NAV_ALIGNED} flex flex-wrap items-center gap-x-12 gap-y-3.5 py-4`}>
            <div className="min-w-0 flex-[1_1_24rem]">
              <h2 id="emergency" className="flex items-center gap-2 text-base">
                <AlertTriangle aria-hidden="true" className="size-5 shrink-0 text-amber-400" />
                Is something wrong right now?
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-white/75">
                Site down? Chrome warning visitors it's not secure? Sending spam? Redirecting
                somewhere it shouldn't? Send me the URL and what you're seeing. I'll tell you
                what's happened and what it takes to fix it — usually within a few hours.
              </p>
            </div>
            <Button
              asChild
              className="h-11 bg-white px-5 font-bold text-surface-deep shadow-none hover:bg-white/90 focus-visible:ring-white focus-visible:ring-offset-surface-deep"
            >
              <Link to="/contact" state={contactAbout("improve")}>
                Get help now
              </Link>
            </Button>
          </div>
        </section>

        <header className={`${NAV_ALIGNED} pt-8 md:pt-11`}>
          <Breadcrumbs
            items={[{ label: "Services", href: "/services" }, { label: "Website Maintenance" }]}
            className="mb-5 md:mb-7"
          />
          {/* Fixed line break, and a size that follows the screen, so the page
              doesn't jump when the web font replaces the fallback. */}
          <h1 className="text-[clamp(1.5rem,calc((100vw-3rem)/11),4.5rem)] font-extrabold leading-[1.05] tracking-[-0.035em]">
            Website Maintenance <br />
            Plans for <span className="text-primary">NZ Businesses</span>
          </h1>
          <div className="mt-5 flex flex-col gap-x-16 gap-y-6 md:mt-7 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-[36rem] text-pretty leading-relaxed text-muted-foreground md:text-xl md:leading-relaxed">
              Updates, backups, security and monitoring — handled monthly, for a fixed price, with
              no lock-in.
            </p>
            <div className="flex flex-col gap-3 sm:items-start">
              <Button asChild size="lg" className="px-6 font-bold">
                <Link to="/contact" state={contactAbout("check")}>
                  Get a free health check
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <p className="text-sm text-muted-foreground">No charge · No obligation to buy a plan</p>
            </div>
          </div>
        </header>

        <section className={`${NAV_ALIGNED} py-14 md:py-20`}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2">
            <h2 id="plans" className={HEADING}>
              Website maintenance plans
            </h2>
            <p className="text-sm text-muted-foreground md:text-base">
              All prices NZD, excluding GST. Month to month — no contract, cancel anytime.
            </p>
          </div>
          <MaintenancePlans labelledBy="plans" />
        </section>

        <section className={`${NAV_ALIGNED} pb-16 md:pb-24`}>
          <p className="max-w-[70rem] text-balance text-2xl font-bold leading-snug tracking-tight md:text-3xl md:leading-snug">
            Most small business websites aren't attacked deliberately. They're found by automated
            scans looking for known, unpatched weaknesses.{" "}
            <span className="text-primary lg:block">
              Maintenance is just not being one of the sites that got left behind.
            </span>
          </p>

          <div className={`${SPLIT} mt-14 md:mt-16`}>
            <div>
              <h2 className={HEADING}>What's included</h2>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                Every plan covers the same core work. The difference between tiers is how much of
                your time I'm on the hook for.
              </p>
            </div>
            <PointList icon={Check} points={CORE_INCLUSIONS} />
          </div>
        </section>

        <section className="border-y border-border/40 bg-surface-alt">
          <div className={`${NAV_ALIGNED} py-16 md:py-24`}>
            <h2 className={HEADING}>How it works</h2>
            <ol className="mt-8 grid gap-x-10 gap-y-8 border-t-2 border-foreground/80 pt-7 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, i) => (
                <li key={step.title} className="flex gap-3 lg:block">
                  <span
                    aria-hidden="true"
                    className="w-6 shrink-0 text-3xl font-extrabold leading-none text-primary lg:text-5xl lg:leading-none"
                  >
                    {i + 1}
                  </span>
                  <div className="pt-0.5 lg:pt-5">
                    <h3 className="text-lg leading-snug">{step.title}</h3>
                    <p className="mt-1.5 leading-relaxed text-muted-foreground">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <div className={`${NAV_ALIGNED} grid gap-x-20 gap-y-16 py-16 md:py-24 lg:grid-cols-2`}>
          <section>
            <h2 className={HEADING}>What's not included</h2>
            <p className="mb-6 mt-4 leading-relaxed text-muted-foreground">
              Saying this plainly is worth more than another feature bullet.
            </p>
            <PointList icon={Minus} iconClass="text-muted-foreground" points={EXCLUSIONS} />
            <p className="mt-6 text-pretty leading-relaxed text-muted-foreground">
              What the market charges, and what maintenance actually costs over a year, is broken
              down in{" "}
              <Link to="/blogs/annual-website-maintenance-costs-nz" className={INLINE_LINK}>
                annual website maintenance costs in NZ
              </Link>
              . If you're not sure you need a plan at all,{" "}
              <Link to="/blogs/do-i-need-a-maintenance-plan" className={INLINE_LINK}>
                that question has its own answer
              </Link>
              . And if you're looking after the site yourself, start with{" "}
              <Link to="/blogs/how-often-website-backup" className={INLINE_LINK}>
                how often a website should be backed up
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className={HEADING}>When you don't need a maintenance plan</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              If your site is a small static or simply-built brochure site with no logins, no
              payments and no plugin sprawl, sitting on managed hosting that patches itself — you
              probably don't need to pay anyone monthly. Keep a backup, let the SSL auto-renew, and
              check it loads occasionally.
            </p>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              I'd rather tell you that than take ${MAINTENANCE_PLANS[0].price} a month for watching
              a site that doesn't need watching.
            </p>
            <h3 className="mb-3 mt-8 text-lg">The plan earns its money when:</h3>
            <PointList icon={Check} points={WORTH_PAYING_WHEN} />
            <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
              See how the{" "}
              <Link to="/projects/portfolio-blog-platform" className={INLINE_LINK}>
                Portfolio &amp; Blog Platform
              </Link>{" "}
              was built with a CMS for ongoing content edits.
            </p>
          </section>
        </div>

        <section className="border-y border-border/40 bg-surface-alt">
          <div className={`${NAV_ALIGNED} ${SPLIT} py-16 md:py-24`}>
            <div>
              <h2 className={HEADING}>Why work with me</h2>
              <p className="mt-5 max-w-[46rem] text-pretty text-lg font-bold leading-relaxed md:text-xl md:leading-relaxed">
                I take a maximum of {MAINTENANCE_CLIENT_CAP} maintenance clients, so each one gets
                actual attention rather than a scheduled script. When those are full, the honest
                answer is that you're on a waiting list.
              </p>
            </div>
            <div>
              <PointList icon={ShieldCheck} points={REASONS} />

              {/* The plans undercut every published NZ plan. An unexplained low
                  price reads as risk, so the reason has its own paragraph here
                  and not only an answer in the questions below. */}
              <div className="mt-8 max-w-[46rem] space-y-4 leading-relaxed text-muted-foreground">
                <p>
                  These plans cost less than most New Zealand agencies charge, and it's worth
                  saying why rather than leaving you to guess. There's no agency overhead and no
                  account manager — I work remotely from Pakistan with clients in New Zealand and
                  Cyprus, so you're paying for the work rather than the layer above it. Ad-hoc
                  changes outside a plan are ${MAINTENANCE_HOURLY}/hour, against the $80–$150 NZ
                  providers commonly publish.
                </p>
                <p>
                  The trade-off is real and I'd rather name it: I'm not down the road for a coffee,
                  and there's a timezone gap. I keep a fixed overlap window each working day and
                  everything is documented in writing, so nothing waits on catching me live.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className={`${NAV_ALIGNED} ${SPLIT} pt-16 md:pt-24`}>
          <h2 className={HEADING}>WordPress website maintenance</h2>
          <p className="max-w-[46rem] text-pretty text-lg leading-relaxed text-muted-foreground md:text-xl md:leading-relaxed">
            WordPress is where maintenance matters most: every plugin is third-party code that needs
            patching on someone else's schedule. The plans above cover WordPress sites too.
          </p>
        </section>

        <section className={`${NAV_ALIGNED} ${SPLIT} py-16 md:py-24`}>
          <h2 className={HEADING}>Questions before you commit</h2>
          <Accordion
            type="single"
            collapsible
            defaultValue={MAINTENANCE_FAQS[0].question}
            className="border-t-2 border-foreground/80"
          >
            {MAINTENANCE_FAQS.map(({ question, answer }) => (
              <AccordionItem key={question} value={question}>
                <AccordionTrigger className="gap-6 py-5 text-left text-base font-bold hover:text-primary hover:no-underline md:text-lg">
                  {question}
                </AccordionTrigger>
                {/* Closed answers stay in the page: the FAQ schema for this
                    route needs every answer to be there. */}
                <AccordionContent
                  forceMount
                  className="max-w-[46rem] pb-6 text-base leading-relaxed text-muted-foreground"
                >
                  {answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <section className="bg-primary text-white dark:border-t dark:border-border dark:bg-card">
          <div
            className={`${NAV_ALIGNED} flex flex-wrap items-end justify-between gap-x-14 gap-y-8 py-16 md:py-24`}
          >
            <div className="min-w-0 flex-[1_1_28rem]">
              <h2 className="text-balance text-4xl font-extrabold tracking-tight md:text-5xl">
                Get a free health check
              </h2>
              <p className="mt-5 max-w-[42rem] text-pretty leading-relaxed text-white/90 dark:text-muted-foreground md:text-lg md:leading-relaxed">
                Send me your URL and I'll tell you what state your site is in — what's outdated,
                what's exposed, and what it'd take to make it safe. No charge, and no obligation to
                buy a plan.
              </p>
            </div>
            <Button asChild size="lg" className={WHITE_BUTTON}>
              <Link to="/contact" state={contactAbout("check")}>
                Get a free health check
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default WebsiteMaintenance;
