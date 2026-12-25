import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { MAINTENANCE_PATH, SERVICES } from "@/data/services";
import { useIntersectionObserver } from "@/hooks/use-intersection-observer";
import { contactAbout } from "@/lib/enquiry";
import { NAV_ALIGNED } from "@/lib/layout";
import { Link } from "react-router-dom";

interface ServicesProps {
  /**
   * Set on /services, where this section sits directly under the page header
   * and its first card row is the LCP element. See `initialVisible` in
   * use-intersection-observer.tsx for why the reveal has to be skipped there.
   */
  aboveFold?: boolean;
  /** Whether to show the maintenance card. */
  showMaintenance?: boolean;
  /** Visible heading and text above the cards. Without it the heading is for screen readers only. */
  intro?: { heading: string; text: string };
}

export const Services = ({
  aboveFold = false,
  showMaintenance = true,
  intro,
}: ServicesProps) => {
  const [ref, isVisible] = useIntersectionObserver({
    threshold: 0.05,
    initialVisible: aboveFold,
  });

  const visibleServices = showMaintenance
    ? SERVICES
    : SERVICES.filter((s) => s.servicePath !== MAINTENANCE_PATH);

  return (
    <section id="services" className={`relative overflow-hidden ${aboveFold ? "pb-20 pt-12 md:py-32" : "py-32"}`}>
      <div className="absolute inset-0 dot-grid opacity-[0.15] pointer-events-none" />
      <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-primary/6 rounded-full blur-[160px] pointer-events-none" />

      <div ref={ref} className={`${NAV_ALIGNED} relative z-10`}>

        {/* Keeps the heading outline intact: the card <h3>s would otherwise
            follow the page <h1> directly and skip a level. */}
        {intro ? (
          <div className="mb-12">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 max-w-3xl">
              {intro.heading}
            </h2>
            <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-2xl">
              {intro.text}
            </p>
          </div>
        ) : (
          <h2 className="sr-only">Web development services</h2>
        )}

        {/* Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
          {visibleServices.map((svc, i) => (
            /* The whole card is clickable, but it is NOT an <a> wrapping the
               card. An outer anchor containing the proof anchor is nested-<a>,
               which is invalid HTML: the parser auto-closes the outer one at
               the inner tag, so the card rendered as two adjacent links with
               the raw href as visible anchor text. The fix is the stretched-
               link pattern — the heading link owns the card via an ::after
               overlay (`before:`/`after:` inset-0), and the proof link sits
               above it on z-index so it stays independently clickable. */
            <div
              key={svc.title}
              className={`tilt-card group relative flex flex-col rounded-2xl border border-border/50 bg-card
                p-8 overflow-hidden shadow-card
                hover:border-primary/35 hover:shadow-card-hover
                ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}`}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              {/* Top accent line */}
              <div className={`absolute top-0 left-0 right-0 h-[3px] ${svc.accentBar}
                scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left`} />

              <div className="relative z-10 flex flex-col flex-1">
                {/* Icon */}
                <div className={`inline-flex p-5 rounded-2xl ${svc.iconBg} ${svc.iconColor} mb-6 w-fit
                  group-hover:scale-115 transition-transform duration-400`}>
                  <svc.icon className="h-7 w-7" />
                </div>

                <h3 className="text-xl font-bold mb-4 group-hover:text-primary transition-colors">
                  {svc.servicePath ? (
                    <Link
                      to={svc.servicePath}
                      className="after:absolute after:inset-0 after:z-20 after:content-['']
                        focus-visible:outline-none focus-visible:underline underline-offset-4"
                    >
                      {svc.title}
                    </Link>
                  ) : (
                    svc.title
                  )}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-6 flex-1 group-hover:text-foreground transition-colors">
                  {svc.description}
                </p>

                {/* Stack — reassurance for a technical reader, one level down
                    from the outcome the card leads with. */}
                <ul className="space-y-3 pt-5 border-t border-border/40">
                  {svc.stack.map(item => (
                    <li key={item} className="flex items-center gap-3 text-xs text-muted-foreground">
                      <CheckCircle2 className={`h-4 w-4 ${svc.iconColor} opacity-70 flex-shrink-0`} />
                      {item}
                    </li>
                  ))}
                </ul>

                {/* Proof. The whole point of the card: a claim and the thing
                    that backs it, without a second click to find out.
                    z-30 keeps it above the heading link's stretched overlay. */}
                <Link
                  to={svc.proof.href}
                  className="relative z-30 mt-5 inline-flex items-center gap-1.5 text-sm font-semibold
                    text-primary hover:underline underline-offset-4 group/proof w-fit"
                >
                  <span>
                    {svc.proofLabel ?? "Case study:"}{" "}
                    <span className="font-bold">{svc.proof.title}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 flex-shrink-0 group-hover/proof:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* CTA Banner */}
        <div className={`relative overflow-hidden rounded-3xl transition-all duration-700 delay-400 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="flex flex-col items-center justify-between gap-8 bg-surface-deep p-10 md:flex-row md:p-14">
            <div>
              <p className="text-white/60 text-sm font-semibold uppercase tracking-[0.12em] mb-2">Custom Work</p>
              <h3 className="text-2xl md:text-3xl font-extrabold text-white mb-3">
                Need a Custom Solution?
              </h3>
              <p className="text-white/70 max-w-lg text-sm md:text-base leading-relaxed">
                Have a unique project in mind? Let's discuss your requirements and create something exceptional together.
              </p>
            </div>
            <Button
              asChild
              size="lg"
              className="group h-13 flex-shrink-0 rounded-lg bg-deep-accent px-8 font-bold text-slate-950 shadow-none hover:bg-deep-accent/90 focus-visible:ring-offset-surface-deep"
            >
              <Link to="/contact" state={contactAbout("webApp")}>
                Start a Project
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform duration-200" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
