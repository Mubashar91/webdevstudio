import type { ReactNode } from "react";
import { LucideIcon, HelpCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { INLINE_LINK } from "@/components/home/styles";
import { useIntersectionObserver } from "@/hooks/use-intersection-observer";
import { NAV_ALIGNED } from "@/lib/layout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export interface LocationValueProp {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface LocationFAQ {
  question: string;
  answer: string;
  /** Turns these words of the answer into a link. The FAQ schema stays plain text. */
  link?: { words: string; to: string };
}

interface LocationHighlightsProps {
  countryName: string;
  title: string;
  /** End of the title, in the accent colour. */
  highlight: string;
  intro: string;
  valueProps: LocationValueProp[];
  industries: string[];
  faqs: LocationFAQ[];
  /**
   * Rendered between the value props and the FAQ — the slot the city coverage
   * section needs. Both of those blocks live inside this component, so a page
   * can't place anything between them without a slot.
   */
  children?: ReactNode;
  /**
   * Set on both geo landing pages, where the value-prop grid sits directly
   * under the page header and is the LCP element. Only that first block is
   * exempted — the FAQ further down keeps its scroll reveal. See
   * `initialVisible` in use-intersection-observer.tsx.
   */
  aboveFold?: boolean;
}

const Answer = ({ answer, link }: LocationFAQ) => {
  if (!link) return <>{answer}</>;
  const [before, after] = answer.split(link.words);
  return (
    <>
      {before}
      <Link to={link.to} className={INLINE_LINK}>
        {link.words}
      </Link>
      {after}
    </>
  );
};

export const LocationHighlights = ({
  countryName,
  title,
  highlight,
  intro,
  valueProps,
  industries,
  faqs,
  children,
  aboveFold = false,
}: LocationHighlightsProps) => {
  const [valuesRef, valuesVisible] = useIntersectionObserver({
    threshold: 0.1,
    initialVisible: aboveFold,
  });
  const [faqRef, faqVisible] = useIntersectionObserver({ threshold: 0.1 });

  return (
    <>
      {/* Value props */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 dot-grid opacity-[0.12] pointer-events-none" />
        <div
          ref={valuesRef}
          className={`${NAV_ALIGNED} relative z-10 transition-all duration-700 ${
            valuesVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
        >
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold mb-4 tracking-tight">
              {title} <span className="text-primary">{highlight}</span>
            </h2>
            <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
              {intro}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-14">
            {valueProps.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-border/50 bg-card p-6 shadow-card
                  hover:shadow-card-hover hover:-translate-y-1 hover:border-primary/30
                  transition-all duration-300"
              >
                <div className="inline-flex p-3 rounded-xl bg-primary/10 text-primary mb-5">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-base mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
              </div>
            ))}
          </div>

          {industries.length > 0 && (
            <div className="text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-muted-foreground mb-5">
                Industries I Build For
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {industries.map((industry) => (
                  <span
                    key={industry}
                    className="px-4 py-2 rounded-full text-sm font-semibold bg-primary/8 border border-primary/15 text-primary"
                  >
                    {industry}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {children}

      {/* FAQ */}
      <section className="py-24 border-t border-border/40">
        <div
          ref={faqRef}
          className={`container mx-auto px-6 max-w-3xl transition-all duration-700 ${
            faqVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
        >
          <div className="section-label mb-6 mx-auto w-fit">
            <HelpCircle className="h-4 w-4" />
            FAQ
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold mb-10 tracking-tight text-center">
            Common Questions from {countryName} Clients
          </h2>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, i) => (
              <AccordionItem key={faq.question} value={`item-${i}`}>
                <AccordionTrigger className="text-left text-base font-semibold hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent forceMount className="text-muted-foreground leading-relaxed">
                  <Answer {...faq} />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </>
  );
};
