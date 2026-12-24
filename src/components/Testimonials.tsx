import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, MapPin, Quote } from "lucide-react";
import { useIntersectionObserver } from "@/hooks/use-intersection-observer";
import { NAV_ALIGNED } from "@/lib/layout";
import { initialsOf, publishedTestimonials, type Testimonial } from "@/data/testimonials";

/**
 * Renders client testimonials from src/data/testimonials.ts.
 *
 * Returns null when there are no verified entries, so the section simply does
 * not appear rather than showing placeholders. See that file for how to add
 * real ones.
 *
 * LAYOUT ADAPTS TO THE COUNT. A fixed three-column grid holding one or two
 * quotes reads as "only one client", so:
 *   1   → a single featured quote, large and centred;
 *   2   → two equal cards side by side;
 *   3+  → the first as a featured quote, the rest in a grid below.
 * Put the strongest, most specific quote first.
 *
 * `prioritiseLocation` lists clients whose `location` contains that text
 * first — the Auckland page passes "New Zealand", so an NZ client's quote is
 * the featured one there.
 *
 * NOTE ON SCHEMA — deliberately no Review/AggregateRating markup here.
 * Google's structured data policy treats reviews a business collects and
 * publishes about itself as "self-serving", and they are ineligible for rich
 * results on Organization and LocalBusiness types; marking them up invites a
 * manual action rather than stars in the SERP. Testimonials still earn their
 * place as on-page social proof — they just should not be marked up. Verified
 * third-party ratings (Google Business Profile, Clutch, Trustpilot) are the
 * supported route to review stars. For the same reason there are no star
 * icons here: stars imply a rating nobody gave.
 */

interface TestimonialsProps {
  prioritiseLocation?: string;
}

function orderFor(list: Testimonial[], location?: string): Testimonial[] {
  if (!location) return list;
  const needle = location.toLowerCase();
  const local = list.filter((t) => t.location?.toLowerCase().includes(needle));
  return [...local, ...list.filter((t) => !local.includes(t))];
}

const Avatar = ({ t, large }: { t: Testimonial; large?: boolean }) => {
  const size = large ? "h-14 w-14 text-base" : "h-11 w-11 text-sm";
  return t.image ? (
    <img
      src={t.image}
      alt=""
      width={large ? 56 : 44}
      height={large ? 56 : 44}
      loading="lazy"
      decoding="async"
      className={`${size} shrink-0 rounded-full object-cover ring-2 ring-background shadow-sm`}
    />
  ) : (
    <div
      aria-hidden="true"
      className={`${size} shrink-0 rounded-full bg-gradient-to-br from-primary to-accent
        flex items-center justify-center font-bold text-primary-foreground ring-2 ring-background shadow-sm`}
    >
      {initialsOf(t.name)}
    </div>
  );
};

/** Name, role, company, place and source: everything that makes it checkable. */
const Attribution = ({ t, large }: { t: Testimonial; large?: boolean }) => (
  <figcaption className="flex items-center gap-4">
    <Avatar t={t} large={large} />
    <div className="min-w-0">
      <p className={`font-bold leading-tight ${large ? "text-base" : "text-sm"}`}>{t.name}</p>
      <p className="mt-0.5 text-sm text-muted-foreground">
        {t.role}
        {t.company && (
          <>
            {t.role && ", "}
            {t.companyUrl ? (
              <a
                href={t.companyUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="font-medium text-foreground/80 underline decoration-border underline-offset-4
                  hover:text-primary hover:decoration-primary transition-colors"
              >
                {t.company}
              </a>
            ) : (
              <span className="font-medium text-foreground/80">{t.company}</span>
            )}
          </>
        )}
      </p>
      {(t.location || t.source) && (
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {t.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              {t.location}
            </span>
          )}
          {t.source &&
            (t.source.url ? (
              <a
                href={t.source.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex items-center gap-1 hover:text-primary transition-colors"
              >
                {t.source.label}
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : (
              <span>{t.source.label}</span>
            ))}
        </p>
      )}
    </div>
  </figcaption>
);

const CaseStudyLink = ({ t }: { t: Testimonial }) =>
  t.projectUrl ? (
    <Link
      to={t.projectUrl}
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary
        hover:gap-2.5 transition-all underline-offset-4 hover:underline"
    >
      Read the case study
      <span className="sr-only"> for {t.company || t.name}</span>
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  ) : null;

const Featured = ({ t }: { t: Testimonial }) => (
  <figure
    className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-border/60 bg-card
      p-8 shadow-card sm:p-12"
  >
    {/* Accent bar and oversized mark: the one piece of decoration, kept quiet. */}
    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-primary-glow to-accent" />
    <Quote
      className="absolute right-6 top-6 h-20 w-20 rotate-180 text-primary/[0.08] sm:right-10 sm:top-8 sm:h-24 sm:w-24"
      aria-hidden="true"
    />

    <blockquote className="relative pr-10 sm:pr-24">
      <p className="text-xl font-medium leading-relaxed tracking-tight text-foreground sm:text-2xl sm:leading-relaxed">
        &ldquo;{t.content}&rdquo;
      </p>
    </blockquote>

    <div className="relative mt-8 flex flex-col gap-5 border-t border-border/50 pt-6 sm:flex-row sm:items-center sm:justify-between">
      <Attribution t={t} large />
      <CaseStudyLink t={t} />
    </div>
  </figure>
);

const Card = ({ t }: { t: Testimonial }) => (
  <figure
    className="group relative flex h-full flex-col rounded-2xl border border-border/60 bg-card p-7 shadow-card
      transition-[border-color,box-shadow] duration-300 hover:border-primary/30 hover:shadow-card-hover"
  >
    <Quote className="mb-4 h-7 w-7 rotate-180 text-primary/30" aria-hidden="true" />
    {/* flex-1 wrapper: the attribution sits on the same baseline across a
        row whether or not a card has a case-study link. */}
    <div className="flex-1">
      <blockquote>
        <p className="text-[0.975rem] leading-relaxed text-foreground/90">&ldquo;{t.content}&rdquo;</p>
      </blockquote>
      {t.projectUrl && (
        <div className="mt-5">
          <CaseStudyLink t={t} />
        </div>
      )}
    </div>
    <div className="mt-6 border-t border-border/50 pt-5">
      <Attribution t={t} />
    </div>
  </figure>
);

export const Testimonials = ({ prioritiseLocation }: TestimonialsProps = {}) => {
  const [ref, isVisible] = useIntersectionObserver({ threshold: 0.05 });
  const testimonials = orderFor(publishedTestimonials(), prioritiseLocation);

  if (testimonials.length === 0) {
    if (import.meta.env.DEV) {
      console.info(
        "[Testimonials] No verified testimonials — section hidden. " +
          "Add real entries in src/data/testimonials.ts and set verified: true."
      );
    }
    return null;
  }

  const sideBySide = testimonials.length === 2;
  const [featured, ...rest] = testimonials;
  const restCols =
    rest.length >= 3 ? "md:grid-cols-2 lg:grid-cols-3" : rest.length === 2 ? "md:grid-cols-2" : "";
  const reveal = (delay: number) => ({
    className: `transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`,
    style: { transitionDelay: `${delay}ms` },
  });

  return (
    <section aria-labelledby="testimonials-heading" className="relative overflow-hidden py-24">
      <div className="pointer-events-none absolute inset-0 bg-surface-alt" />
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-[0.12]" />

      <div ref={ref} className={`${NAV_ALIGNED} relative z-10`}>
        <div {...reveal(0)}>
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <div className="section-label mb-5">
              <Quote className="h-4 w-4" aria-hidden="true" />
              Client feedback
            </div>
            <h2 id="testimonials-heading" className="mb-4 text-4xl font-bold tracking-tight md:text-5xl">
              In my clients&rsquo; <span className="text-primary">own words</span>
            </h2>
            <p className="text-lg leading-relaxed text-muted-foreground">
              Every quote is published with the client&rsquo;s permission, under their real name and
              business.
            </p>
          </div>
        </div>

        {sideBySide ? (
          <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
            {testimonials.map((t, i) => (
              <div key={`${t.name}-${t.company}`} {...reveal(100 + i * 80)}>
                <Card t={t} />
              </div>
            ))}
          </div>
        ) : (
          <>
            <div {...reveal(100)}>
              <Featured t={featured} />
            </div>
            {rest.length > 0 && (
              <div className={`mx-auto mt-6 grid gap-6 ${restCols} ${rest.length >= 3 ? "max-w-6xl" : "max-w-4xl"}`}>
                {rest.map((t, i) => (
                  <div key={`${t.name}-${t.company}`} {...reveal(180 + i * 80)}>
                    <Card t={t} />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
