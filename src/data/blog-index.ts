/**
 * Every blog post WITHOUT its body — for anything that lists, counts or links
 * to posts.
 *
 * src/data/blogs.ts holds the full text of every article. Importing it for a
 * title or a count put all of that text in the bundle of every page that did
 * so — which, through seo.ts, was every page. Import from here instead; only
 * the article page (src/pages/BlogDetail.tsx) should import blogs.ts.
 *
 * The data comes from `virtual:blog-index`, which the blogIndex() plugin in
 * vite.config.ts derives from blogs.ts at build time, read time included. To
 * change a post, edit blogs.ts as before — this module follows automatically.
 */
import BLOG_INDEX_DATA from "virtual:blog-index";
// Type-only: erased at build, so it does not pull the article bodies in.
import type { BlogPost } from "./blogs";

export type BlogMeta = Omit<BlogPost, "content" | "readTime"> & {
  /** Prose words in the body — wordCountOf() in blogs.ts. */
  wordCount: number;
  /** Display read time — readTimeOf() in blogs.ts. */
  readTime: string;
};

export const BLOG_INDEX: BlogMeta[] = BLOG_INDEX_DATA;

/**
 * Posts newest-first, for anything that renders a list to a reader.
 *
 * BLOG_POSTS is maintained in the order posts were written, so slicing it
 * directly surfaced the three OLDEST articles — the 2025 React/MERN posts —
 * on the homepage widget, while every buyer-intent post sat below them. Two
 * costs: the site's strongest internal page passed its link equity to the
 * three least commercial posts, and the index read as abandoned to a crawler
 * (newest visible date was Nov 2025 on a site publishing in Aug 2026).
 *
 * A copy, not a sort in place: BLOG_POSTS order is also what the prerenderer
 * and DYNAMIC_ROUTES iterate, and mutating a module-level export from a
 * component render is the kind of thing that works until it doesn't.
 *
 * Sorted on publishedAt, not updatedAt — this is "latest articles", not
 * "recently touched". Revising an old post shouldn't push it back to the top.
 */
export const POSTS_BY_NEWEST: BlogMeta[] = [...BLOG_INDEX].sort(
  (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)
);

/**
 * The filters on /blogs. A post's own `category` is what its badge shows;
 * a topic groups categories too small to be worth a filter of their own.
 *
 * A category missing from every topic still appears under "All", but under no
 * filter, so add new categories here.
 */
export const BLOG_TOPICS: { id: string; label: string; categories: string[] }[] = [
  { id: "pricing", label: "Pricing", categories: ["Pricing"] },
  { id: "hiring", label: "Hiring", categories: ["Hiring"] },
  { id: "web-development", label: "Web Development", categories: ["Web Development"] },
  { id: "business", label: "Business", categories: ["Business", "SEO"] },
  { id: "technical", label: "Technical", categories: ["React", "TypeScript", "MERN"] },
];

/** Posts written for developers rather than for business owners. */
export function isTechnicalPost(post: Pick<BlogPost, "category">): boolean {
  return BLOG_TOPICS.some(
    (topic) => topic.id === "technical" && topic.categories.includes(post.category)
  );
}

/**
 * The large post that opens /blogs. Chosen by hand because the newest post is
 * often a narrow one; change the slug to feature another. Falls back to the
 * newest post if the slug no longer exists.
 */
const FEATURED_SLUG = "business-website-cost-2026";
export const FEATURED_POST: BlogMeta =
  POSTS_BY_NEWEST.find((post) => post.slug === FEATURED_SLUG) ?? POSTS_BY_NEWEST[0];

export function findBlogMeta(slug: string): BlogMeta | undefined {
  return BLOG_INDEX.find((post) => post.slug === slug);
}

/**
 * The most recent date across all posts, as the /blogs listing's own lastmod.
 *
 * The listing page's `lastmod` in site.config.mjs was hand-maintained, and had
 * drifted a full ten days behind the posts it lists — a schema audit found
 * WebPage.dateModified saying 2026-07-30 on a page whose own blogPost array
 * carried entries dated 2026-08-09. The listing is, by definition, exactly as
 * fresh as its newest post, so nobody should have to remember to bump it.
 *
 * Dates are ISO (YYYY-MM-DD), which sorts correctly as a string.
 */
export function latestBlogDate(): string {
  return BLOG_INDEX.reduce((latest, post) => {
    const date = post.updatedAt ?? post.publishedAt;
    return date > latest ? date : latest;
  }, "");
}
