import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { NAV_ALIGNED } from "@/lib/layout";
import { FOUNDER_NAME } from "@/lib/site.config.mjs";
import { ARROW_LINK, CARD, HEADING, INLINE_LINK, LABEL } from "./styles";

/** A shorter version of components/RemoteWorking.tsx on /about. Keep the facts the same. */
const points: { title: string; body: string; to?: string }[] = [
  {
    title: "New Zealand",
    body: "I'm 7–8 hours behind you, so we meet at a set time in your morning. Work happens during your evening and night.",
    to: "/web-development-new-zealand",
  },
  {
    title: "Cyprus",
    body: "I'm 2–3 hours ahead, so our afternoons overlap for calls, demos and planning.",
    to: "/web-development-cyprus",
  },
  {
    title: "Everything in writing",
    body: "Written progress updates, every decision recorded, and a reply within 24 hours.",
  },
  {
    title: "You own it all",
    body: "The code, domain and hosting are in your name. Pay by bank transfer, Wise or PayPal.",
  },
];

export const HomeRemote = () => (
  <section aria-labelledby="home-remote" className="pb-16 pt-10 md:pb-24 md:pt-14">
    <div className={NAV_ALIGNED}>
      <div className={`${CARD} grid gap-9 p-6 sm:p-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:p-12`}>
        <div>
          <p className={`${LABEL} text-primary`}>Working with me</p>
          <h2 id="home-remote" className={HEADING}>
            Remote, but never hard to reach
          </h2>
          <p className="mb-3 mt-4 leading-relaxed text-muted-foreground">
            I'm {FOUNDER_NAME}. I work from Pakistan with set overlap hours for each region, so you
            always know when you'll hear back.
          </p>
          <Link to="/about" className={ARROW_LINK}>
            More about me
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>

        <ul className="grid content-center gap-x-10 gap-y-7 sm:grid-cols-2">
          {points.map(({ title, body, to }) => (
            <li key={title}>
              <h3 className="text-base">
                {to ? <Link to={to} className={INLINE_LINK}>{title}</Link> : title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);
