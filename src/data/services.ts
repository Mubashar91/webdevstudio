import { BarChart3, Code, FileText, Globe, Server, ShieldCheck, Zap } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { STATIC_PROJECTS } from "@/data/projects";
import { MAINTENANCE_PLANS } from "@/lib/site.config.mjs";

/** The one service that is a monthly plan rather than a build. */
export const MAINTENANCE_PATH = "/services/website-maintenance";

/**
 * Resolves a card's proof link against the real case-study data.
 *
 * Hardcoding "/projects/hospital-management-system" here would work until
 * someone renamed a slug, at which point the services page would quietly link
 * into a 404 — the one page where a broken proof link costs an enquiry.
 * Throwing at module load makes that a failed build instead, and the
 * prerenderer executes this module, so a bad slug can't reach production.
 */
const proofOf = (slug: string) => {
  const project = STATIC_PROJECTS.find((p) => p.slug === slug);
  if (!project) {
    throw new Error(`Services: no case study with slug "${slug}"`);
  }
  return { href: `/projects/${slug}`, title: project.title };
};

/**
 * Named by outcome, not by technology.
 *
 * These read "React Development", "Backend Solutions", "Responsive Design" —
 * which is what the work IS, not what anyone buys. Nobody with a budget
 * searches for "responsive design"; they search for the thing they need built.
 * The stack still appears, one line down, where it reassures a technical
 * reader without being the headline for a non-technical one.
 *
 * Every card carries a case study. That's the harder half of the change: a
 * service claim next to a link proving the claim answers "can he actually
 * build this?" in the same eyeful, and it wires /services into /projects
 * instead of dead-ending at the contact form.
 */
export interface ServiceCard {
  icon: LucideIcon;
  title: string;
  description: string;
  stack: string[];
  /** Where the card's proof link points, and what it's called. */
  proof: { href: string; title: string };
  /**
   * Overrides the "Case study:" prefix on the proof link.
   *
   * Every card here is a build service backed by a delivered project. The
   * maintenance card is the exception — it's an ongoing service with no case
   * study to point at, so it links to its own page instead. Labelling that
   * "Case study:" would promise proof the link doesn't deliver.
   */
  proofLabel?: string;
  /** Path to the service detail page. When set, the card becomes clickable to that page. */
  servicePath?: string;
  iconBg: string;
  iconColor: string;
  accentBar: string;
}

export const SERVICES: ServiceCard[] = [
  {
    icon: Globe,
    title: "Business & Marketing Websites",
    description:
      "Fast, credible sites for service businesses — built to load in under two seconds on a phone and to rank for the services they sell.",
    stack: ["React", "TypeScript", "Tailwind CSS", "SEO & schema markup"],
    proof: proofOf("software-house-website"),
    servicePath: "/services/business-marketing-websites",
    iconBg: "bg-primary/10", iconColor: "text-primary", accentBar: "bg-primary",
  },
  {
    icon: Code,
    title: "Custom Web Applications",
    description:
      "Data-driven applications with real user roles and real workflows — most recently a hospital platform where reception, doctors and administrators share one patient record.",
    stack: ["React", "TypeScript", "Node.js", "MongoDB"],
    proof: proofOf("hospital-management-system"),
    servicePath: "/services/custom-web-applications",
    iconBg: "bg-accent/10", iconColor: "text-accent", accentBar: "bg-accent",
  },
  {
    icon: BarChart3,
    title: "Dashboards & Internal Tools",
    description:
      "Admin panels and reporting screens for the people who run the business — order, inventory and payment views that stay readable as the numbers move.",
    stack: ["React", "Node.js", "Socket.io", "MongoDB"],
    proof: proofOf("ecommerce-dashboard"),
    servicePath: "/services/dashboards-internal-tools",
    iconBg: "bg-primary/10", iconColor: "text-primary", accentBar: "bg-primary",
  },
  {
    icon: Zap,
    title: "Performance & Core Web Vitals",
    description:
      "Fixing LCP, INP and CLS on a site you already have, measured on real mobile connections rather than a desktop lab score.",
    stack: ["Core Web Vitals", "Lighthouse", "Bundle analysis", "Caching"],
    proof: proofOf("software-house-website"),
    servicePath: "/services/performance-core-web-vitals",
    iconBg: "bg-primary/10", iconColor: "text-primary", accentBar: "bg-primary",
  },
  {
    // The one card that sells an ongoing service rather than a build. It was
    // reachable only from a line in the page header, which is not where anyone
    // looks for a service — the grid is the list of what this business does,
    // and maintenance being absent from it read as not offered.
    icon: ShieldCheck,
    title: "Website Maintenance & Support",
    description:
      "Updates, backups, security and uptime monitoring on a site you already have — handled monthly for a fixed price, with no lock-in contract.",
    stack: ["Staged updates", "Off-site backups", "Uptime monitoring", "Monthly report"],
    proof: {
      href: MAINTENANCE_PATH,
      title: `plans from $${MAINTENANCE_PLANS[0].price}/month NZD`,
    },
    proofLabel: "See",
    servicePath: MAINTENANCE_PATH,
    iconBg: "bg-primary/10", iconColor: "text-primary", accentBar: "bg-primary",
  },
  {
    icon: Server,
    title: "APIs & Backend Systems",
    description:
      "Secure APIs and backend workflows that keep applications, payments and third-party services working together reliably.",
    stack: ["Node.js", "REST APIs", "Authentication", "MongoDB"],
    proof: proofOf("restful-api-service"),
    // No servicePath, deliberately — on this card and the next. There is no
    // dedicated page for either, and pointing their titles at another
    // service's page made two cards with different names lead to the same
    // URLs as their neighbours, which an audit flagged as duplicate links.
    // The case-study link below is still the card's proof.
    iconBg: "bg-accent/10", iconColor: "text-accent", accentBar: "bg-accent",
  },
  {
    icon: FileText,
    title: "Content Platforms",
    description:
      "Structured content platforms that make publishing, editing and growing a useful website straightforward for the people running it.",
    stack: ["React", "TypeScript", "Content modelling", "SEO & schema markup"],
    proof: proofOf("portfolio-blog-platform"),
    iconBg: "bg-primary/10", iconColor: "text-primary", accentBar: "bg-primary",
  },
];
