import { Link } from "react-router-dom";
import { SectionHeading } from "@/components/home/SectionHeading";
import { CARD, CARD_LINK } from "@/components/home/styles";
import { POSTS_BY_NEWEST } from "@/data/blog-index";
import { TECH_STACK } from "@/data/tech-stack";
import { NAV_ALIGNED } from "@/lib/layout";

/** Homepage teaser: the three newest guides. The full listing on /blogs is BlogArchive. */
export const Blogs = () => (
  <section id="blog" className="scroll-mt-16 pb-10 pt-16 md:pb-14 md:pt-24">
    <div className={NAV_ALIGNED}>
      {/* The link names the full count, so the three cards read as a sample of
          the archive that the number strip counts. */}
      <SectionHeading
        label="Free guides"
        title="Straight answers on cost & care"
        link={{ to: "/blogs", text: `View all ${POSTS_BY_NEWEST.length} guides` }}
      />

      <ul className="grid gap-5 md:grid-cols-3">
        {POSTS_BY_NEWEST.slice(0, 3).map((post) => (
          <li
            key={post.slug}
            className={`${CARD} relative p-6 transition-colors hover:border-primary/50`}
          >
            <p className="text-sm text-muted-foreground">{post.readTime}</p>
            <h3 className="mt-2 text-balance text-lg leading-snug">
              <Link to={`/blogs/${post.slug}`} className={CARD_LINK}>
                {post.title}
              </Link>
            </h3>
          </li>
        ))}
      </ul>

      {/* Labelled, because on their own under the guides these look like topics
          to filter by. Not a heading: it isn't part of the guides. */}
      <div className="mt-8 flex flex-col gap-x-5 gap-y-3 lg:flex-row lg:items-center">
        <p id="home-tech" className="shrink-0 text-sm font-semibold">Technologies I work with</p>
        <ul aria-labelledby="home-tech" className="flex flex-wrap gap-2">
          {TECH_STACK.map(({ name }) => (
            <li
              key={name}
              className="inline-flex min-h-8 items-center rounded-full border border-border bg-card px-3 text-sm text-muted-foreground"
            >
              {name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);
