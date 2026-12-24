import { Link } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import { BlogCard } from "@/components/BlogCard";
import { Button } from "@/components/ui/button";
import { useIntersectionObserver } from "@/hooks/use-intersection-observer";
import { NAV_ALIGNED } from "@/lib/layout";
import { POSTS_BY_NEWEST } from "@/data/blog-index";

/** Homepage teaser. The full listing on /blogs is BlogArchive. */
export const Blogs = () => {
  const [ref, isVisible] = useIntersectionObserver({ threshold: 0.05 });
  // Newest first — the three most recent posts, not the three that happen to
  // sit at the top of BLOG_POSTS.
  const posts = POSTS_BY_NEWEST.slice(0, 3);

  return (
    <section id="blog" className="relative overflow-hidden py-28">
      <div className="absolute inset-0 bg-surface-alt pointer-events-none" />
      <div className="absolute inset-0 dot-grid opacity-[0.12] pointer-events-none" />

      <div ref={ref} className={`${NAV_ALIGNED} relative z-10`}>
          <div
            className={`text-center mb-16 transition-all duration-700 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
            }`}
          >
            <div className="section-label mb-8">
              <BookOpen className="h-5 w-5" />
              Insights
            </div>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight">
              Latest{" "}
              <span className="text-primary">Blog Posts</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
              Practical guides on website costs, hiring a developer, and getting more from your business website.
            </p>
          </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post, i) => (
            <BlogCard
              key={post.slug}
              post={post}
              className={isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}
              style={{ transitionDelay: `${i * 80}ms` }}
            />
          ))}
        </div>

          <div
            className={`text-center mt-14 transition-all duration-700 delay-300 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            {/* Names the full count, so the three cards above read as a
                sample of the archive the stats tile counts. asChild, because
                a <button> inside an <a> is invalid interactive nesting. */}
            <Button
              asChild
              variant="outline"
              size="lg"
              className="px-10 h-12 border-border/55 hover:border-primary/45 hover:bg-primary/5 font-bold gap-2.5 rounded-2xl"
            >
              <Link to="/blogs">
                View all {POSTS_BY_NEWEST.length} guides
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
      </div>
    </section>
  );
};
