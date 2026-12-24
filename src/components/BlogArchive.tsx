import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "react-router-dom";
import { BlogCard, FeaturedBlogCard } from "@/components/BlogCard";
import { Button } from "@/components/ui/button";
import { BLOG_TOPICS, FEATURED_POST, POSTS_BY_NEWEST } from "@/data/blog-index";
import { NAV_ALIGNED } from "@/lib/layout";

/** Divides evenly by the two- and three-column grids, so rows stay full. */
const PAGE_SIZE = 12;

const TOPICS = BLOG_TOPICS.map((topic) => ({
  ...topic,
  posts: POSTS_BY_NEWEST.filter((post) => topic.categories.includes(post.category)),
}));

const noSubscription = () => () => {};

/** False in the prerendered HTML and while hydrating it, true afterwards. */
const useHydrated = () =>
  useSyncExternalStore(noSubscription, () => true, () => false);

/** The /blogs listing: topic filter, one featured post, and the rest in pages. */
export const BlogArchive = () => {
  // The topic lives in the URL so that a filtered list can be shared and is
  // still filtered after pressing Back from an article. The prerendered page is
  // always the full list, so the parameter is ignored until hydration is done.
  const [params, setParams] = useSearchParams();
  const hydrated = useHydrated();
  const topicId = hydrated ? params.get("topic") : null;
  const topic = TOPICS.find(({ id }) => id === topicId);

  const [limit, setLimit] = useState(PAGE_SIZE);
  const listRef = useRef<HTMLUListElement>(null);
  const focusIndex = useRef<number | null>(null);

  const featured = topic ? undefined : FEATURED_POST;
  const posts = topic ? topic.posts : POSTS_BY_NEWEST.filter((post) => post !== featured);
  const total = posts.length + (featured ? 1 : 0);
  const visible = Math.min(limit, posts.length) + (featured ? 1 : 0);

  const selectTopic = (id?: string) => {
    setLimit(PAGE_SIZE);
    setParams(id ? { topic: id } : {}, { replace: true });
  };

  const showMore = () => {
    focusIndex.current = limit;
    setLimit(limit + PAGE_SIZE);
  };

  // The new cards appear above the button, behind a keyboard user's focus, so
  // move focus to the first of them.
  useEffect(() => {
    if (focusIndex.current === null) return;
    listRef.current?.children[focusIndex.current]
      ?.querySelector<HTMLAnchorElement>("h3 a")
      ?.focus({ preventScroll: true });
    focusIndex.current = null;
  }, [limit]);

  const filters = [
    { id: undefined, label: "All", count: POSTS_BY_NEWEST.length },
    ...TOPICS.map(({ id, label, posts: inTopic }) => ({ id, label, count: inTopic.length })),
  ];

  return (
    <section id="blog" className="bg-surface-alt py-10 md:py-14">
      <div className={NAV_ALIGNED}>
        {/* Keeps the outline intact: the card <h3>s would otherwise follow the
            page <h1> directly and skip a level. */}
        <h2 className="sr-only">Guides</h2>

        <div role="group" aria-label="Filter guides by topic" className="mb-8 flex flex-wrap gap-2">
          {filters.map(({ id, label, count }) => {
            const active = topic?.id === id;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={() => selectTopic(id)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors
                  ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:border-primary/50 hover:text-primary"
                  }`}
              >
                {label}
                <span className={active ? "" : "text-muted-foreground"}>{count}</span>
              </button>
            );
          })}
        </div>

        {featured && (
          <div className="mb-8">
            <FeaturedBlogCard post={featured} />
          </div>
        )}

        {/* Every post stays in the markup and the later ones are only hidden.
            This page is how crawlers reach the archive, and the prerendered
            HTML is all most of them see, so rendering just the first page would
            leave most articles without a link from here. Images are lazy, so
            hidden cards download nothing. */}
        <ul ref={listRef} className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <li key={post.slug} hidden={i >= limit}>
              <BlogCard post={post} className="h-full" />
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col items-center gap-4">
          <p role="status" className="text-sm text-muted-foreground">
            Showing {visible} of {total} guides
          </p>
          {limit < posts.length && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={showMore}
              className="rounded-2xl border-border px-10 font-bold"
            >
              Load more guides
            </Button>
          )}
        </div>
      </div>
    </section>
  );
};
