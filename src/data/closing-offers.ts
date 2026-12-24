import { isTechnicalPost } from "./blog-index";
import type { BlogPost } from "./blogs";
import type { Enquiry } from "@/lib/enquiry";

/** The box that closes every article. Its button always goes to /contact. */
export interface ClosingOffer {
  heading: string;
  text: string;
  button: string;
  /** What the contact form opens on. */
  enquiry: Enquiry;
  /** Quieter links beside the button, most specific first. */
  links: { label: string; to: string }[];
}

/**
 * Three rules for the copy below:
 *
 * - Say how to start, not what the reader gets. Most articles end on a sentence
 *   that already says it ("send me the URL and I'll tell you..."), and this box
 *   sits directly under it.
 * - No prices. Cyprus articles are EUR-only and most others are not, so a
 *   figure here would contradict some of them. /services has the prices.
 * - No new promises. Each offer (health check, speed check, estimate, second
 *   opinion, 30-minute call) is already made on a service page or in the
 *   articles themselves. Change it there too if the offer changes.
 */
const SERVICES = { label: "See services and pricing", to: "/services" };
const WORK = { label: "See recent work", to: "/projects" };

const GENERAL: ClosingOffer = {
  heading: "Want a fixed quote for your website?",
  text: "Tell me what you need. You get a fixed scope and a written quote before any work starts.",
  button: "Get a fixed quote",
  enquiry: "website",
  links: [SERVICES, WORK],
};

/** For the code tutorials, whose readers are developers and not buyers. */
const TECHNICAL: ClosingOffer = {
  heading: "Working on a React or MERN project?",
  text: "Tell me what you're building. You get a fixed scope and a written quote before any work starts.",
  button: "Get in touch",
  enquiry: "webApp",
  links: [SERVICES, WORK],
};

const HIRING: ClosingOffer = {
  heading: "Looking for a developer you can talk to directly?",
  text: "There's no account manager in between: you talk to the person who will build your site. The call is free and takes about 30 minutes.",
  button: "Book a free call",
  enquiry: "call",
  links: [WORK, { label: "How I work", to: "/about" }],
};

/**
 * Articles whose category doesn't say what the reader needs next: "Pricing"
 * covers both a salon website and a customer portal. Anything not listed gets
 * an offer from its category, so a new post works without being added here.
 */
const BY_POST: { offer: ClosingOffer; slugs: string[] }[] = [
  {
    offer: {
      heading: "Planning a website for your business in Cyprus?",
      text: "Tell me what you need. You work directly with the developer, and the scope and price are agreed before work starts.",
      button: "Get a fixed quote",
      enquiry: "website",
      links: [
        { label: "Web development in Cyprus", to: "/web-development-cyprus" },
        { label: "See a live Cyprus project", to: "/projects/mk-nails-beauty" },
      ],
    },
    slugs: [
      "website-cost-cyprus-2026",
      "website-cost-limassol-nicosia",
      "web-developer-cyprus-what-to-look-for",
      "cyprus-multilingual-website",
      "hiring-remote-developer-cyprus",
    ],
  },
  {
    offer: {
      heading: "Planning a website for your business in New Zealand?",
      text: "Tell me what you need. You get a fixed scope and a written quote before any work starts, and I can invoice in NZD.",
      button: "Get a fixed quote",
      enquiry: "website",
      links: [
        { label: "Web development in New Zealand", to: "/web-development-new-zealand" },
        WORK,
      ],
    },
    slugs: ["website-cost-new-zealand-2026", "website-redesign-cost-new-zealand"],
  },
  {
    offer: {
      heading: "Want someone else to look after your website?",
      text: "Start with a free health check: what's outdated, what's exposed, and whether you need a plan at all. All I need is your website address.",
      button: "Get a free health check",
      enquiry: "check",
      links: [{ label: "See maintenance plans", to: "/services/website-maintenance" }],
    },
    slugs: [
      "annual-website-maintenance-costs-nz",
      "do-i-need-a-maintenance-plan",
      "who-updates-my-website",
      "how-often-website-backup",
      "keep-website-secure-without-developer",
      "website-down-what-to-do",
      "what-is-web-hosting",
      "take-over-existing-website-developer",
    ],
  },
  {
    offer: {
      heading: "Planning a booking system, portal or web app?",
      text: "You don't need a finished spec to ask. A few sentences on who will use it and what they need to do is enough to start.",
      button: "Get a free estimate",
      enquiry: "webApp",
      links: [
        { label: "See custom web applications", to: "/services/custom-web-applications" },
        WORK,
      ],
    },
    slugs: [
      "custom-web-app-cost-2026",
      "custom-web-application-cost",
      "customer-portal-development-cost",
      "customer-login-website-cost",
      "booking-website-cost",
      "do-i-need-an-app-or-a-website",
    ],
  },
  {
    offer: {
      heading: "Got a quote you're not sure about?",
      text: "Paste it into the contact form or email it to me, with a line on what you asked for. The review is free.",
      button: "Get a free second opinion",
      enquiry: "quote",
      links: [SERVICES, WORK],
    },
    slugs: [
      "how-to-compare-web-developer-quotes",
      "why-web-development-quotes-differ",
      "what-should-be-in-web-development-quote",
      "is-my-web-developer-overcharging-me",
    ],
  },
  {
    offer: {
      heading: "Not sure what your website needs?",
      text: "Send me the address and tell me what's bothering you about it. The check is free, and you don't need to know the cause.",
      button: "Get a free website check",
      enquiry: "check",
      links: [SERVICES, WORK],
    },
    slugs: [
      "signs-your-website-is-losing-customers",
      "signs-your-business-needs-a-new-website",
      "why-website-not-showing-on-google",
      "website-not-getting-leads",
      "does-my-website-need-a-developer",
      "fix-or-rebuild-website",
    ],
  },
  {
    offer: {
      heading: "Want to know what's slowing your website down?",
      text: "Send me your website address. I'll tell you what's actually slow and roughly what it would take to fix. No charge.",
      button: "Get a free speed check",
      enquiry: "check",
      links: [
        { label: "How I fix slow websites", to: "/services/performance-core-web-vitals" },
        WORK,
      ],
    },
    slugs: ["why-is-my-website-slow"],
  },
  { offer: HIRING, slugs: ["cost-to-hire-web-developer-2026"] },
];

export function closingOfferFor(post: Pick<BlogPost, "slug" | "category">): ClosingOffer {
  const listed = BY_POST.find(({ slugs }) => slugs.includes(post.slug));
  if (listed) return listed.offer;
  if (isTechnicalPost(post)) return TECHNICAL;
  return post.category === "Hiring" ? HIRING : GENERAL;
}

/**
 * What a contact link inside an article's text opens the form on. "Book a free
 * 30-minute call" means a call wherever it appears; "Get in touch" means what
 * the article is about.
 */
export function enquiryForLink(label: string, offer: ClosingOffer): Enquiry {
  if (/\bcall\b/i.test(label)) return "call";
  return offer.enquiry === "call" ? "unsure" : offer.enquiry;
}
