import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { contactAbout, PACKAGE_ENQUIRY } from "@/lib/enquiry";
import { NAV_ALIGNED } from "@/lib/layout";
import { SERVICE_PACKAGES } from "@/lib/seo";
import { HEADING, LABEL } from "./styles";

/**
 * The same packages as components/Pricing.tsx, from the same source as the
 * price schema, so the three can't disagree. "US$" because the maintenance
 * strip further up this page is in NZ dollars.
 */
export const HomePricing = () => (
  <section
    id="pricing"
    className="scroll-mt-16 bg-surface-deep py-16 text-white dark:border-y dark:border-border md:py-24"
  >
    <div className={NAV_ALIGNED}>
      <div className="mb-8 max-w-2xl md:mb-10">
        <p className={`${LABEL} text-deep-accent`}>Pricing</p>
        <h2 className={HEADING}>Clear pricing, no surprises</h2>
        <p className="mt-4 leading-relaxed text-white/75">
          Every project starts with a free call and a fixed written quote, agreed before any work
          starts. Invoiced in USD, NZD or EUR, and happy to work under your NDA.
        </p>
      </div>

      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 md:[&>:last-child]:col-span-2 lg:[&>:last-child]:col-span-1">
        {SERVICE_PACKAGES.map((pkg) => {
          // A monthly arrangement starts with a conversation, not a quote.
          const byCall = pkg.unit === "month";
          return (
            <li
              key={pkg.id}
              className={`flex flex-col rounded-2xl border p-6 xl:p-7 ${
                pkg.featured
                  ? "border-card bg-card text-card-foreground dark:border-primary/50"
                  : "border-white/15 bg-white/[0.04]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg">{pkg.name}</h3>
                {pkg.featured && (
                  <span className="whitespace-nowrap rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                    Most popular
                  </span>
                )}
              </div>

              <p className={`mt-4 text-sm ${pkg.featured ? "text-muted-foreground" : "text-white/70"}`}>
                From{" "}
                <span
                  className={`text-4xl font-extrabold tracking-tight lg:text-3xl xl:text-4xl ${pkg.featured ? "text-foreground" : "text-white"}`}
                >
                  US${pkg.priceFrom.toLocaleString("en-US")}
                </span>{" "}
                /{pkg.unit}
              </p>
              <p className={`mt-1 text-sm ${pkg.featured ? "text-muted-foreground" : "text-white/70"}`}>
                {pkg.timeline}
              </p>

              <ul className="mb-7 mt-5 space-y-2.5 text-sm">
                {pkg.includes.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <Check
                      aria-hidden="true"
                      className={`mt-0.5 size-4 shrink-0 ${pkg.featured ? "text-primary" : "text-deep-accent"}`}
                    />
                    {item}
                  </li>
                ))}
              </ul>

              <Button
                asChild
                size="lg"
                variant={pkg.featured ? "default" : "outline"}
                className={`mt-auto text-sm font-bold ${
                  pkg.featured
                    ? ""
                    : "border-white/40 bg-transparent text-white hover:border-white/70 hover:bg-white/10 focus-visible:ring-deep-accent focus-visible:ring-offset-surface-deep"
                }`}
              >
                <Link to="/contact" state={contactAbout(byCall ? "call" : PACKAGE_ENQUIRY[pkg.id])}>
                  {byCall ? "Book a call" : "Get a quote"}
                </Link>
              </Button>
            </li>
          );
        })}
      </ul>
    </div>
  </section>
);
