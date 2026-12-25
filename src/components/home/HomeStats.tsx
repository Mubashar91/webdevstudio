import { Link } from "react-router-dom";
import { BLOG_INDEX } from "@/data/blog-index";
import { STATIC_PROJECTS } from "@/data/projects";
import { NAV_ALIGNED } from "@/lib/layout";

/**
 * The same four facts as components/Stats.tsx on /about, under the same rule:
 * a visitor can check every number. The two counts come from the data and link
 * to the pages that hold them.
 */
const stats: { value: string; label: string; to?: string }[] = [
  { value: String(STATIC_PROJECTS.length), label: "case studies", to: "/projects" },
  { value: "5+ years", label: "building since 2020" },
  { value: "24h", label: "response time" },
  { value: String(BLOG_INDEX.length), label: "free guides", to: "/blogs" },
];

export const HomeStats = () => (
  <section aria-label="In numbers" className="border-y border-border bg-card">
    <dl className={`${NAV_ALIGNED} grid grid-cols-2 gap-x-6 gap-y-7 py-8 md:grid-cols-4 md:py-9`}>
      {stats.map(({ value, label, to }) => (
        <div key={label} className="flex flex-col-reverse justify-end">
          <dt className="text-muted-foreground">
            {to ? (
              <Link
                to={to}
                className="inline-flex min-h-8 items-center underline decoration-foreground/25 underline-offset-4 hover:text-primary hover:decoration-primary"
              >
                {label}
              </Link>
            ) : (
              <span className="inline-flex min-h-8 items-center">{label}</span>
            )}
          </dt>
          <dd className="text-3xl font-extrabold tracking-tight md:text-4xl">{value}</dd>
        </div>
      ))}
    </dl>
  </section>
);
