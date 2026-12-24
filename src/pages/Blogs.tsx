import { Navigation } from "@/components/Navigation";
import { PageHeader } from "@/components/PageHeader";
import { BlogArchive } from "@/components/BlogArchive";
import { CTA } from "@/components/CTA";
import { Footer } from "@/components/Footer";
import { useSEO } from "@/hooks/use-seo";
import { NAV_ALIGNED } from "@/lib/layout";
import { breadcrumbNodeFor, canonicalPath, pageGraph, routeMeta } from "@/lib/seo";
import { POSTS_BY_NEWEST } from "@/data/blog-index";

const meta = routeMeta("/blogs")!;

const Blogs = () => {
  useSEO({
    title: meta.title,
    description: meta.description,
    canonical: canonicalPath("/blogs"),
    structuredData: pageGraph("/blogs", [
      {
        "@type": "Blog",
        "@id": `${canonicalPath("/blogs")}#blog`,
        name: "WebDevStudio — Developer Blog",
        description: "Articles on React, TypeScript, and MERN stack development.",
        url: canonicalPath("/blogs"),
        publisher: { "@id": `${canonicalPath("/")}#organization` },
        // Newest first, like the visible list (which also pulls one featured
        // post out to the top).
        blogPost: POSTS_BY_NEWEST.map((post) => ({
          "@type": "BlogPosting",
          "@id": `${canonicalPath(`/blogs/${post.slug}`)}#article`,
          headline: post.title,
          description: post.excerpt,
          url: canonicalPath(`/blogs/${post.slug}`),
          // image, dateModified and publisher are all required for Article
          // rich-result eligibility; without them these entries could never
          // qualify no matter how good the content was.
          image: post.coverImage,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt ?? post.publishedAt,
          author: { "@id": `${canonicalPath("/")}#founder` },
          publisher: { "@id": `${canonicalPath("/")}#organization` },
        })),
      },
      breadcrumbNodeFor([
        { name: "Home", path: "/" },
        { name: "Blog", path: "/blogs" },
      ]),
    ]),
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      <main id="main-content" className="pt-20">
        <PageHeader
          title="Website Costs &"
          highlight="Hiring Guides"
          description="Practical guides on website costs, hiring a developer, and getting more from your business website."
          breadcrumbs={[{ label: "Blog" }]}
          containerClassName={NAV_ALIGNED}
        />
        <BlogArchive />
        <CTA />
      </main>
      <Footer />
    </div>
  );
};

export default Blogs;
