import { Link } from "react-router-dom";
import { publishedTestimonials } from "@/data/testimonials";
import { NAV_ALIGNED } from "@/lib/layout";
import { CARD, HEADING, INLINE_LINK, LABEL } from "./styles";

/** A link when there is an address, so visitors can check who said it. */
const Source = ({ text, url }: { text: string; url?: string }) =>
  url ? (
    <a href={url} target="_blank" rel="noopener noreferrer nofollow" className={INLINE_LINK}>
      {text}
    </a>
  ) : (
    text
  );

/**
 * Client quotes in the homepage layout. Like components/Testimonials.tsx on
 * the other pages, it shows nothing until src/data/testimonials.ts has a
 * verified quote. Put the strongest three first: only those show here.
 */
export const HomeTestimonials = () => {
  const quotes = publishedTestimonials().slice(0, 3);
  if (quotes.length === 0) return null;
  // One quote alone in a three-column row looks like something failed to load.
  const single = quotes.length === 1;

  return (
    <section aria-labelledby="home-testimonials" className="pt-16 md:pt-24">
      <div className={NAV_ALIGNED}>
        <p className={`${LABEL} text-primary`}>What clients say</p>
        <h2 id="home-testimonials" className={HEADING}>
          Small businesses I've built for
        </h2>
        <ul
          className={`mt-6 grid gap-5 md:mt-8 ${single ? "" : quotes.length === 2 ? "md:grid-cols-2" : "lg:grid-cols-3"}`}
        >
          {quotes.map((quote) => (
            <li key={`${quote.name}-${quote.company}`}>
              <figure className={`${CARD} flex h-full flex-col gap-6 p-6 ${single ? "md:p-10" : "md:p-7"}`}>
                <blockquote
                  className={`max-w-4xl text-pretty leading-relaxed ${single ? "text-lg font-medium md:text-2xl md:leading-relaxed" : ""}`}
                >
                  “{quote.content}”
                </blockquote>
                <figcaption className="mt-auto text-sm">
                  <span className="block font-bold">{quote.name}</span>
                  <span className="mt-0.5 block text-muted-foreground">
                    {quote.role},{" "}
                    <Source text={quote.company} url={quote.companyUrl} />
                    {quote.location && `, ${quote.location}`}
                  </span>
                  {quote.source && (
                    <span className="mt-0.5 block text-muted-foreground">
                      <Source text={quote.source.label} url={quote.source.url} />
                    </span>
                  )}
                  {quote.projectUrl && (
                    <Link to={quote.projectUrl} className={`${INLINE_LINK} mt-2 inline-block font-semibold`}>
                      Read the case study
                    </Link>
                  )}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
