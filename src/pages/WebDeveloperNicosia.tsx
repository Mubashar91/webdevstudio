import { Link } from "react-router-dom";
import { Clock, Coins, MessagesSquare } from "lucide-react";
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
import { CYPRUS_EUR_FROM, NICOSIA_FAQS as faqs } from "@/lib/site.config.mjs";

const meta = routeMeta("/web-developer-nicosia")!;

/**
 * The three claims the honest-remote pitch rests on here.
 *
 * Deliberately not "local" anything — the page never asserts a Nicosia
 * presence, because a lead who asks to meet and finds there's no office is a
 * lead and a reputation lost at once. The timezone claim is the one that is
 * genuinely stronger for Cyprus than for New Zealand, so it leads.
 */
const whyRemote = [
  {
    icon: Clock,
    title: "Real afternoon overlap",
    description:
      "Cyprus runs about 2–3 hours behind me, so demos and planning calls happen live rather than overnight. That is a materially different arrangement from hiring across ten time zones.",
  },
  {
    icon: MessagesSquare,
    title: "You brief the person who builds it",
    description:
      "No junior behind a salesperson. The developer you talk to is the developer writing the code, so nothing is lost being relayed through a middle layer.",
  },
  {
    icon: Coins,
    title: "Fixed price, and you own everything",
    description:
      "The full cost is agreed before any work starts — no hourly meter, no surprise invoice — and the code, domain and hosting are in your name from day one.",
  },
];

const WebDeveloperNicosia = () => {
  useSEO({
    title: meta.title,
    description: meta.description,
    canonical: canonicalPath("/web-developer-nicosia"),
    structuredData: pageGraph("/web-developer-nicosia", [
      // ProfessionalService scoped to one city, NOT LocalBusiness: there is no
      // Nicosia address and claiming one would be false. areaServed carries
      // the geography honestly, which is what Google expects from a
      // service-area business. areaServed comes from cityArea() — the same
      // builder entry-server.tsx uses — so the prerendered node and the node
      // hydration emits can't drift apart.
      {
        "@type": "Service",
        "@id": `${canonicalPath("/web-developer-nicosia")}#service`,
        name: "Web Design for Nicosia Businesses",
        description:
          "Remote web design and development for businesses in Nicosia, Cyprus — fixed-price, delivered by WebDevStudio.",
        url: canonicalPath("/web-developer-nicosia"),
        serviceType: "Web Development",
        provider: { "@id": `${canonicalPath("/")}#organization` },
        areaServed: cityArea("Nicosia", "Cyprus"),
        availableChannel: {
          "@type": "ServiceChannel",
          serviceUrl: canonicalPath("/contact"),
          availableLanguage: { "@type": "Language", name: "English" },
        },
      },
      faqNodeFor(faqs),
      // Nested under Cyprus rather than flat off Home — this page is one level
      // more specific than the country page and the trail should say so.
      breadcrumbNodeFor([
        { name: "Home", path: "/" },
        { name: "Cyprus", path: "/web-development-cyprus" },
        { name: "Nicosia", path: "/web-developer-nicosia" },
      ]),
    ]),
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      <main id="main-content" className="pt-20">
        <PageHeader
          title="Web Developer & Web Design in"
          highlight="Nicosia"
          description="A web developer for Nicosia businesses, without the studio overhead: fast, mobile-first websites at a fixed price agreed before work starts, with a real working overlap most afternoons."
          breadcrumbs={[
            { label: "Cyprus", href: "/web-development-cyprus" },
            { label: "Nicosia" },
          ]}
          cta={{
            // Matches the "free 30-min call" in the meta description.
            label: "Book a free 30-min call",
            to: "/contact",
            enquiry: "call",
            note: "Fixed price agreed before any work starts",
          }}
          footnote={
            <>
              Prefer the country-wide picture? See{" "}
              <Link
                to="/web-development-cyprus"
                className="text-primary hover:underline font-medium"
              >
                web development for Cyprus businesses
              </Link>
              . Based on the coast? See{" "}
              <Link
                to="/web-design-limassol"
                className="text-primary hover:underline font-medium"
              >
                web design in Limassol
              </Link>
              .
            </>
          }
        />

        <section className="py-16 bg-surface-alt border-y border-border/40">
          <div className="container mx-auto px-6 max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-primary mb-3">
              Built for a Nicosia business
            </p>
            <h2 className="text-2xl md:text-3xl font-bold mb-6">
              Web development in Nicosia: a site you can open right now
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-8">
              MK Nails &amp; Beauty runs branches in Nicosia and Larnaca. The
              homepage lets visitors browse treatments and book directly with
              the Nicosia branch.
            </p>

            <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
              <a
                href="https://mknailsnbeauty.com"
                target="_blank"
                rel="noopener"
                className="font-semibold text-primary hover:underline underline-offset-4"
              >
                Open the live site →
              </a>
              <Link
                to="/projects/mk-nails-beauty"
                className="font-semibold text-primary hover:underline underline-offset-4"
              >
                Read the full case study →
              </Link>
            </div>

          </div>
        </section>

        {/* The objection, answered before it's asked. */}
        <section className="py-16">
          <div className="container mx-auto px-6 max-w-3xl">
            <h2 className="text-2xl md:text-3xl font-bold mb-6">
              Why hire a web developer who isn&apos;t in Nicosia
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              It&apos;s the fair question, so here are the real answers. You
              aren&apos;t paying for an office and a management layer sitting on
              top of the person who builds the thing, and you brief the
              developer directly — nothing gets relayed through an account
              manager and lost on the way.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-10">
              The trade-off, stated plainly: I&apos;m not in Nicosia for a
              coffee. What softens that here more than anywhere else I work is
              the clock — a 2–3 hour gap means genuine live overlap most
              afternoons, so demos and planning happen in real time rather than
              overnight.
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

        {/* The Cyprus-specific decision that moves a quote more than the city
            does, and that most quotes leave until it's too late to plan for. */}
        <section className="py-16 bg-surface-alt border-y border-border/40">
          <div className="container mx-auto px-6 max-w-3xl">
            <h2 className="text-2xl md:text-3xl font-bold mb-6">
              The language decision, before you get a quote
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              English alone is usually right if you sell to expats,
              international clients, or the professional and financial services
              market. Greek earns its cost when your customers are Cypriot
              consumers. Russian is worth considering depending on who you
              actually serve.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-6">
              What a second language is <em>not</em> is a translate widget
              bolted on afterwards. It is a second version of every page, with
              its own structure and its own hreflang, plus an ongoing cost every
              time you change anything. Decide before the build and it&apos;s a
              design constraint. Decide after and it&apos;s a rebuild.
            </p>
            <Link
              to="/blogs/cyprus-multilingual-website"
              className="font-medium text-primary hover:underline underline-offset-4"
            >
              How to decide whether you need two languages →
            </Link>
          </div>
        </section>

        <section className="py-16 bg-surface-alt border-y border-border/40">
          <div className="container mx-auto px-6 max-w-3xl">
            <h2 className="text-2xl font-bold mb-4">What shapes a Nicosia website quote</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              List the services that need their own pages, the languages your customers use,
              and the details visitors need for each location. If you serve customers in Greek
              and English, ask who will write each version and what updates will cost.
            </p>
            <Link
              to="/blogs/website-cost-limassol-nicosia"
              className="text-primary hover:underline font-medium"
            >
              Compare website costs in Nicosia and Limassol →
            </Link>
          </div>
        </section>

        <Testimonials />

        <FAQ items={faqs} title="Web design in Nicosia — common questions" />

        {/* The honesty section. It is the main reason the other geo pages read
            as credible, and it costs nothing to keep saying. */}
        <section className="py-16">
          <div className="container mx-auto px-6 max-w-3xl">
            <h2 className="text-2xl font-bold mb-4">
              When a Nicosia studio is the better buy
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              If you need someone to write your Greek copy, shoot your
              photography, run your ads, and sit across a table while you do it,
              that is a different purchase and a local studio does it properly.
              I&apos;d tell you that on the call rather than after the invoice.
              What I do is build the thing, for a price agreed in writing, with
              you owning all of it at the end.
            </p>
          </div>
        </section>

      </main>
      <Footer />
    </div>
  );
};

export default WebDeveloperNicosia;
