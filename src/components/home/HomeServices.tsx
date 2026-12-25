import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { MAINTENANCE_PATH, SERVICES } from "@/data/services";
import { contactAbout } from "@/lib/enquiry";
import { NAV_ALIGNED } from "@/lib/layout";
import { MAINTENANCE_PLANS } from "@/lib/site.config.mjs";
import { SectionHeading } from "./SectionHeading";
import { CARD, CARD_LINK } from "./styles";

const builds = SERVICES.filter((service) => service.servicePath !== MAINTENANCE_PATH);
const maintenance = SERVICES.find((service) => service.servicePath === MAINTENANCE_PATH);

export const HomeServices = () => (
  <section id="services" className="scroll-mt-16 pb-10 pt-16 md:pb-14 md:pt-24">
    <div className={NAV_ALIGNED}>
      <SectionHeading
        label="Services"
        title="What I build"
        link={{ to: "/contact", state: contactAbout("webApp"), text: "Need something custom? Start a project" }}
      />

      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {builds.map(({ title, description, servicePath, proof }) => (
          <li
            key={title}
            className={`${CARD} relative flex flex-col p-6 transition-colors hover:border-primary/50`}
          >
            <h3 className="text-lg">
              {servicePath ? (
                <Link to={servicePath} className={CARD_LINK}>
                  {title}
                </Link>
              ) : (
                title
              )}
            </h3>
            <p className="mb-3 mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
            {/* Two services have no page of their own; there the case study is
                what the whole card opens. */}
            <Link
              to={proof.href}
              className={`mt-auto w-fit text-balance py-1 text-sm font-semibold text-primary underline-offset-4 hover:underline ${servicePath ? "relative z-10" : CARD_LINK}`}
            >
              Case study: {proof.title}
            </Link>
          </li>
        ))}
      </ul>

      {maintenance && (
        <div className="relative mt-5 flex flex-wrap items-center justify-between gap-x-10 gap-y-4 rounded-2xl border border-transparent bg-surface-deep p-6 text-white transition-colors hover:border-deep-accent/60 dark:border-border md:px-8 md:py-7">
          <div className="min-w-0 flex-[1_1_20rem]">
            <h3 className="text-lg">
              <Link to={MAINTENANCE_PATH} className={CARD_LINK}>
                {maintenance.title}
              </Link>
            </h3>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-white/75">
              {maintenance.description}
            </p>
          </div>
          <p className="inline-flex items-center gap-2 text-lg font-bold text-deep-accent">
            From NZ${MAINTENANCE_PLANS[0].price}/month
            <ArrowRight aria-hidden="true" className="size-5" />
          </p>
        </div>
      )}
    </div>
  </section>
);
