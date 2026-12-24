import { Link } from "react-router-dom";
import { Clock, FileText, Globe, KeyRound } from "lucide-react";

/**
 * How remote delivery actually runs, for buyers in New Zealand and Cyprus.
 *
 * An audit found the homepage said nothing about working hours and the About
 * page said only "Remote — worldwide", while the business targets Auckland,
 * Nicosia and Limassol from Pakistan. Leaving buyers to discover the time
 * difference costs more trust than stating it.
 *
 * Every claim here is already made elsewhere on the site — the NZ, Cyprus and
 * Auckland FAQs, the contact page's 24-hour response, the invoicing answers.
 * If one of those changes, change it here too.
 */
const points = [
  {
    icon: Clock,
    title: "New Zealand: 7–8 hours ahead",
    body: "A set call time in your morning for demos and planning. Work happens while it's evening and night in NZ, so progress is waiting for you the next morning.",
    link: { to: "/web-development-new-zealand", label: "Working with NZ businesses" },
  },
  {
    icon: Globe,
    title: "Cyprus: 2–3 hours behind",
    body: "A comfortable overlap most afternoons, so live calls, demos and planning happen in your normal working day.",
    link: { to: "/web-development-cyprus", label: "Working with Cyprus businesses" },
  },
  {
    icon: FileText,
    title: "Everything in writing",
    body: "Written progress updates, every decision recorded, and a reply to any message within 24 hours — progress never depends on us being online at the same moment.",
  },
  {
    icon: KeyRound,
    title: "Fixed price, owned by you",
    body: "A written quote before work starts, invoiced in USD, NZD or EUR by bank transfer, Wise or PayPal. The code, domain and hosting are in your name.",
  },
];

export const RemoteWorking = () => (
  <section aria-labelledby="remote-working" className="py-20 border-t border-border/40">
    <div className="mx-auto box-content max-w-5xl px-6 lg:px-10">
      <div className="max-w-2xl mb-10">
        <h2 id="remote-working" className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">
          How working remotely with me runs
        </h2>
        <p className="text-muted-foreground leading-relaxed">
          I work remotely from Pakistan with clients in New Zealand and Cyprus. There&apos;s no
          office to visit, so here is exactly how hours, updates and payment work instead.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 gap-6">
        {points.map((point) => (
          <div key={point.title} className="rounded-2xl border border-border/50 bg-card p-6 shadow-card">
            <div className="inline-flex p-3 rounded-xl bg-primary/10 text-primary mb-4">
              <point.icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="font-bold mb-2">{point.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{point.body}</p>
            {point.link && (
              <Link
                to={point.link.to}
                className="inline-block mt-3 text-sm font-semibold text-primary hover:underline underline-offset-4"
              >
                {point.link.label} →
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  </section>
);
