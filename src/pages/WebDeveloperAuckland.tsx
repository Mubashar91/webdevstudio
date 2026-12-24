import { Link } from "react-router-dom";
import { Coins, MessagesSquare, ShieldCheck, Code2 } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { PageHeader } from "@/components/PageHeader";
import { FAQ } from "@/components/FAQ";
// Renders nothing until a verified testimonial exists in src/data/testimonials.ts.
import { Testimonials } from "@/components/Testimonials";
import { Footer } from "@/components/Footer";
import { cityArea } from "@/data/geoPageData";
import { useSEO } from "@/hooks/use-seo";
import {
  breadcrumbNodeFor,
  canonicalPath,
  faqNodeFor,
  pageGraph,
  routeMeta,
} from "@/lib/seo";
// FAQs live in site.config.mjs so the prerenderer emits FAQPage schema into the
// static HTML; importing them here keeps the visible accordion identical to the
// markup, which Google requires.
import { AUCKLAND_FAQS as faqs, SERVICE_PACKAGES } from "@/lib/site.config.mjs";

const meta = routeMeta("/web-developer-auckland")!;
// Read from the package data so this page can't quote a different price from
// /services or the NZ hub.
const marketingPackage = SERVICE_PACKAGES.find((service) => service.id === "landing")!;

/**
 * What a New Zealand build has to handle that a generic one doesn't. An audit
 * found the page had no NZ-specific substance: no price in NZ terms, nothing
 * on the Privacy Act, GST display or the integrations NZ businesses run on.
 * Kept to facts about NZ requirements and how the work is scoped — no claimed
 * NZ clients, which the site doesn't have yet.
 */
const nzSpecifics = [
  {
    title: "Prices in New Zealand terms",
    body: `Websites start at USD $${marketingPackage.priceFrom.toLocaleString("en-US")} for up to six pages, fixed before work starts and invoiced in USD or NZD — by bank transfer, Wise or PayPal, whichever suits you.`,
  },
  {
    title: "Privacy Act 2020",
    body: "Any New Zealand business collecting names or emails through a website is covered by the Privacy Act 2020. Forms collect only what you actually need, and the site can carry a privacy statement saying what is collected and why.",
  },
  {
    title: "GST-inclusive prices for shoppers",
    body: "If you sell to consumers, the prices on your site should include GST. An online shop is set up to show GST-inclusive prices from the start, not patched later.",
  },
  {
    title: "Xero, Stripe or Windcave",
    body: "If you invoice through Xero or take payments through Stripe or Windcave, put it in the brief. Connecting a form or checkout to them is scoped and priced in the fixed quote, not discovered halfway through the build.",
  },
];

// The three claims the honest-remote pitch actually rests on. Deliberately not
// "local" anything — the page never asserts Auckland presence, because a lead
// who asks to meet and finds there's no office is a lead and a reputation lost
// at once.
const whyRemote = [
  {
    icon: Coins,
    title: "No Auckland agency overhead",
    description:
      "Auckland agencies quote NZ$15,000–$30,000+ for work a lower-overhead developer delivers for a fraction of it. You're not paying for a Ponsonby office and a layer of account managers between you and the person building the thing.",
  },
  {
    icon: MessagesSquare,
    title: "You brief the person who builds it",
    description:
      "No junior behind a salesperson. The developer you talk to is the developer writing the code, so nothing gets lost being relayed through a middle layer.",
  },
  {
    icon: ShieldCheck,
    title: "Fixed price, and you own everything",
    description:
      "The full cost is agreed before any work starts — no hourly meter, no surprise invoice — and the code, domain and hosting are in your name from day one.",
  },
];

const WebDeveloperAuckland = () => {
  useSEO({
    title: meta.title,
    description: meta.description,
    canonical: canonicalPath("/web-developer-auckland"),
    structuredData: pageGraph("/web-developer-auckland", [
      // City-scoped Service, linked to the site-wide Organization by @id.
      // areaServed comes from cityArea() — the same builder the prerenderer
      // uses in entry-server.tsx — so the node crawlers read and the node
      // hydration emits are identical.
      {
        "@type": "Service",
        "@id": `${canonicalPath("/web-developer-auckland")}#service`,
        name: "Web Developer & Website Design for Auckland Businesses",
        description:
          "Remote web development and website design for businesses in Auckland, New Zealand — fixed-price, delivered by WebDevStudio.",
        url: canonicalPath("/web-developer-auckland"),
        serviceType: "Web Development",
        provider: { "@id": `${canonicalPath("/")}#organization` },
        areaServed: cityArea("Auckland", "New Zealand"),
        availableChannel: {
          "@type": "ServiceChannel",
          serviceUrl: canonicalPath("/contact"),
          availableLanguage: { "@type": "Language", name: "English" },
        },
      },
      faqNodeFor(faqs),
      breadcrumbNodeFor([
        { name: "Home", path: "/" },
        { name: "Auckland", path: "/web-developer-auckland" },
      ]),
    ]),
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      <main id="main-content" className="pt-20">
        <PageHeader
          title="Web Developer & Website Design in"
          highlight="Auckland"
          description="Website design and custom web apps for Auckland small businesses — built fast, priced up front, and delivered remotely without agency overhead."
          breadcrumbs={[{ label: "Auckland" }]}
          cta={{
            // Same wording as the meta description, so the promise in the
            // search result is the button on the page.
            label: "Book a free 30-min call",
            to: "/contact",
            enquiry: "call",
            note: "Fixed price agreed before any work starts",
          }}
          footnote={
            <>
              Prefer the country-wide picture? See{" "}
              <Link
                to="/web-development-new-zealand"
                className="text-primary hover:underline font-medium"
              >
                web development for New Zealand
              </Link>
              .
            </>
          }
        />

        {/* The honest-remote section. This is the content the country page
            doesn't have, and the reason this page isn't a near-duplicate: it
            answers the objection an Auckland buyer is actually holding, by
            name, instead of pretending to be local. */}
        <section className="py-16 bg-surface-alt">
          <div className="container mx-auto px-6 max-w-3xl">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              Working with a remote developer — the fair question first
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The honest question every Auckland business asks is why hire
              someone who isn&apos;t in Auckland. Two real answers: you&apos;re
              not paying for a city-centre office and a management layer on top
              of the person who builds the thing, and you work directly with the
              developer, so nothing gets lost in relay.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-8">
              The trade-off I won&apos;t hide: I&apos;m not down the road for a
              coffee, and Auckland is seven to eight hours ahead of me (eight
              during NZ daylight saving). Here&apos;s
              how that actually works — a set call time in your morning for demos
              and planning, everything else documented in writing so progress
              never depends on catching me live, and work handed back overnight
              ready for your next NZ morning. If in-person meetings matter more
              to you than price and direct access, a local developer is the
              right call, and I&apos;ll tell you so.
            </p>

            <div className="grid sm:grid-cols-3 gap-6">
              {whyRemote.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border/50 bg-card p-6 shadow-card"
                >
                  <div className="inline-flex p-3 rounded-xl bg-primary/10 text-primary mb-4">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Proof before pitch: a real build an Auckland reader can open and
            check, rather than a claimed local client the site can't show. */}
        <section className="py-16">
          <div className="container mx-auto px-6 max-w-3xl">
            <h2 className="text-2xl md:text-3xl font-bold mb-4 flex items-center gap-3">
              <Code2 className="h-6 w-6 text-primary" />
              Recent work you can actually check
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The strongest thing a remote developer can offer instead of a
              local address is work you can open and verify. The{" "}
              <Link
                to="/projects/hospital-management-system"
                className="text-primary font-semibold hover:underline underline-offset-4"
              >
                hospital management system
              </Link>{" "}
              is a role-based platform where reception, doctors and
              administrators work from one patient record, with permissions
              enforced at the API rather than hidden in the interface — the kind
              of build where getting the hard part right is the whole job.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              You can read how it was built, and see the rest, on the{" "}
              <Link
                to="/projects"
                className="text-primary font-semibold hover:underline underline-offset-4"
              >
                projects page
              </Link>
              .
            </p>
          </div>
        </section>

        {/* Auckland-specific market context — not on the NZ-wide page */}
        <section className="py-16 bg-surface-alt border-y border-border/40">
          <div className="container mx-auto px-6 max-w-3xl">
            <h2 className="text-2xl md:text-3xl font-bold mb-8">
              Why Auckland businesses choose remote development
            </h2>

            <div className="space-y-8">
              <div>
                <h3 className="text-lg font-bold mb-3">Auckland's agency pricing gap</h3>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Auckland web agencies quote NZ$15,000–$30,000+ for standard business sites and NZ$40,000–$80,000+ for custom applications. The premium reflects city-centre rent, salaries in one of NZ's most expensive markets, and account management layers. A remote developer with lower overhead delivers the same quality build at 50–70% of the Auckland price, with no compromise on code quality or accountability.
                </p>
                <p className="text-muted-foreground text-sm italic">
                  This pricing gap doesn't reflect skill difference — it reflects geographic overhead. You pay for the office and the middle layer, not the developer.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-bold mb-3">The Auckland tech startup ecosystem</h3>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Auckland holds most of New Zealand's tech sector, concentrated around the Viaduct, Ponsonby and Freemans Bay. Bootstrapped startups and early-stage founders there hit the same wall: agency minimums that make small projects uneconomic, and a full-time developer salary that is a serious commitment before there is revenue to support it. Remote developers offer a third option — fixed-price projects without the agency markup or the employment cost.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-bold mb-3">Who chooses this model in Auckland</h3>
                <ul className="space-y-2 text-muted-foreground text-sm">
                  <li className="flex gap-3">
                    <span className="text-primary font-bold flex-shrink-0">•</span>
                    <span><strong>Service businesses</strong> (accountants, lawyers, plumbers) needing fast, credible websites without the $20k+ Auckland agency price</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-primary font-bold flex-shrink-0">•</span>
                    <span><strong>Early-stage founders</strong> who need custom apps or dashboards but don't want to hire full-time or commit to an expensive retainer</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-primary font-bold flex-shrink-0">•</span>
                    <span><strong>Auckland agencies</strong> looking to outsource builds without raising prices or maintaining full-time staff</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-primary font-bold flex-shrink-0">•</span>
                    <span><strong>Growth-stage companies</strong> needing project work without the overhead of negotiating with local studios or managing junior developers</span>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-bold mb-3">What makes remote work for Auckland teams</h3>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  The timezone gap (Auckland is seven to eight hours ahead of me) sounds like a problem — but it's actually an advantage. You get:
                </p>
                <ul className="space-y-2 text-muted-foreground text-sm">
                  <li className="flex gap-3">
                    <span className="text-primary font-bold flex-shrink-0">✓</span>
                    <span>Scheduled standup in your morning, my evening (live demo, questions, planning)</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-primary font-bold flex-shrink-0">✓</span>
                    <span>Work completed overnight and ready for your next NZ morning</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-primary font-bold flex-shrink-0">✓</span>
                    <span>Written documentation instead of meetings — every decision is recorded</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-primary font-bold flex-shrink-0">✓</span>
                    <span>No "I need this urgently" last-minute changes — scope is agreed upfront and time-boxed</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Backs up "Website Design" in the title and H1 — before this, the
            body only ever talked about development. */}
        <section className="py-16">
          <div className="container mx-auto px-6 max-w-3xl">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              Website design for Auckland small businesses
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Most Auckland small businesses don&apos;t need a web application.
              They need a website that looks credible, loads quickly on a
              phone, and turns a search into a call or an enquiry. That is a
              design job as much as a build job, and I do both, so the person
              who lays out the page is the one who makes it fast.
            </p>
            <ul className="space-y-2 text-muted-foreground text-sm mb-4">
              <li className="flex gap-3">
                <span className="text-primary font-bold flex-shrink-0">•</span>
                <span><strong>Designed for the phone first</strong>, then widened for desktop, because that is where a local search happens</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-bold flex-shrink-0">•</span>
                <span><strong>One page per service</strong>, so each thing you offer can be found on Google on its own terms</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-bold flex-shrink-0">•</span>
                <span><strong>A clear next step on every page</strong> — call, email or enquiry form — without scrolling to find it</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-bold flex-shrink-0">•</span>
                <span><strong>Up to six pages, live in 2–3 weeks</strong>, at a fixed price agreed before work starts</span>
              </li>
            </ul>
            <p className="text-muted-foreground leading-relaxed">
              What website design here doesn&apos;t include is a brand identity
              or a photo shoot. You bring the logo, the words and the photos,
              and I turn them into a site. The details are on the{" "}
              <Link
                to="/services/business-marketing-websites"
                className="text-primary font-semibold hover:underline underline-offset-4"
              >
                business and marketing websites
              </Link>{" "}
              page.
            </p>
          </div>
        </section>

        <section className="py-16 border-t border-border/40">
          <div className="container mx-auto px-6 max-w-3xl">
            <h2 className="text-2xl md:text-3xl font-bold mb-8">
              Building a website for a New Zealand business
            </h2>
            <div className="grid sm:grid-cols-2 gap-6">
              {nzSpecifics.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border/50 bg-card p-6 shadow-card"
                >
                  <h3 className="font-bold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Testimonials prioritiseLocation="New Zealand" />

        <section className="py-16 bg-surface-alt border-y border-border/40">
          <div className="container mx-auto px-6 max-w-3xl">
            <h2 className="text-2xl font-bold mb-4">Comparing quotes from Auckland studios</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Give each studio the same page list and ask whether copy, photography
              and launch support are included. Check which figures exclude GST so you
              can compare what you would actually pay.
            </p>
            <Link
              to="/blogs/website-cost-new-zealand-2026"
              className="text-primary hover:underline font-medium"
            >
              Compare New Zealand website price ranges →
            </Link>
          </div>
        </section>

        <FAQ items={faqs} title="Auckland web developer — common questions" />

      </main>
      <Footer />
    </div>
  );
};

export default WebDeveloperAuckland;
