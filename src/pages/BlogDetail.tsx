import { useMemo, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ArticleContentsDisclosure, ArticleContentsSidebar } from "@/components/ArticleContents";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSEO } from "@/hooks/use-seo";
import {
  breadcrumbNodeFor,
  canonicalPath,
  faqNodeFor,
  pageGraphFor,
  SITE_NAME,
  withBrand,
} from "@/lib/seo";
import { faqsOf, findBlogPost, readTimeOf, relatedPosts, wordCountOf } from "@/data/blogs";
import { isTechnicalPost } from "@/data/blog-index";
import { headingIds } from "@/lib/article-headings";
import { NAV_ALIGNED } from "@/lib/layout";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
// schemaImage for <head> (og:image, BlogPosting.image) and optimizedImage for
// the visible hero — the head wants >=1200px, the page wants the card size.
import { CARD_IMAGE, optimizedImage, schemaImage } from "@/lib/images";

/**
 * Renders the two inline markers post bodies use: `**bold**` and
 * `[label](/path)`.
 *
 * Deliberately not a Markdown library. Long-form buyer-intent copy needs
 * emphasis on the key phrase of a paragraph and the occasional cross-link to
 * another post; pulling in a parser and a sanitiser for that would be a lot of
 * bytes and an XSS surface for two patterns. Anything unmatched renders as
 * literal text, and nothing here ever sets innerHTML.
 */
const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

/** Underlined at rest: colour alone doesn't mark a link inside body text. */
const INLINE_LINK =
  "text-primary font-medium underline decoration-primary/40 underline-offset-4 hover:decoration-primary";

function renderInline(text: string): ReactNode[] {
  return text.split(INLINE).filter(Boolean).map((part, i) => {
    const bold = /^\*\*([^*]+)\*\*$/.exec(part);
    if (bold) {
      return (
        <strong key={i} className="font-bold text-foreground">
          {bold[1]}
        </strong>
      );
    }

    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const [, label, href] = link;
      // Internal paths go through the router so navigation stays client-side;
      // anything else is treated as external and opened safely.
      return href.startsWith("/") ? (
        <Link key={i} to={href} className={INLINE_LINK}>
          {label}
        </Link>
      ) : (
        <a
          key={i}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={INLINE_LINK}
        >
          {label}
        </a>
      );
    }

    return <span key={i}>{part}</span>;
  });
}

/** Hides the cover on phones without downloading it there. */
const EMPTY_IMAGE = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

/**
 * Closing offer. Most posts are read by business owners deciding what a site
 * should cost; the three code tutorials are read by developers, and a "quote
 * for your website" makes no sense at the end of those.
 */
const CLOSING_OFFER = {
  business: {
    heading: "Want a fixed quote for your website?",
    text: "Tell me what you need. You get a fixed scope and a written quote before any work starts.",
    button: "Get a fixed quote",
  },
  technical: {
    heading: "Working on a React or MERN project?",
    text: "Tell me what you're building. You get a fixed scope and a written quote before any work starts.",
    button: "Get in touch",
  },
};

const BlogDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const post = slug ? findBlogPost(slug) : undefined;
  const faqs = post ? faqsOf(post) : [];
  const related = post ? relatedPosts(post) : [];
  const ids = useMemo(() => (post ? headingIds(post.content) : []), [post]);
  // Top-level sections only; the h3s beneath them would triple the list.
  const contents = useMemo(
    () =>
      (post?.content ?? []).flatMap((block, i) =>
        block.type === "h2" ? [{ id: ids[i]!, text: block.text }] : []
      ),
    [post, ids]
  );

  useSEO({
    // withBrand, matching the prerendered <title>. Building the branded title
    // by hand here skipped the 62-character rule, so a long post shipped a
    // standalone title in the static HTML and gained " | WebDevStudio" the
    // moment React hydrated.
    title: post ? withBrand(post.title) : `Article Not Found | ${SITE_NAME}`,
    description: post?.excerpt ?? "The requested blog article could not be found.",
    canonical: slug ? canonicalPath(`/blogs/${slug}`) : undefined,
    ogImage: schemaImage(post?.coverImage),
    ogType: "article",
    noindex: !post,
    structuredData: post
      ? pageGraphFor(
          {
            // This page's own identity, not the listing's — see pageGraphFor.
            // These four fields mirror DYNAMIC_ROUTES in entry-server.tsx
            // exactly, so the prerendered graph and this one describe the same
            // page.
            path: `/blogs/${post.slug}`,
            title: withBrand(post.title),
            description: post.excerpt,
            image: schemaImage(post.coverImage),
            lastmod: post.updatedAt ?? post.publishedAt,
          },
          [
          {
            "@type": "BlogPosting",
            "@id": `${canonicalPath(`/blogs/${post.slug}`)}#article`,
            headline: post.title,
            description: post.excerpt,
            image: schemaImage(post.coverImage),
            datePublished: post.publishedAt,
            // Google treats a missing dateModified as "never updated".
            // Falling back to publish date is accurate and avoids the gap.
            dateModified: post.updatedAt ?? post.publishedAt,
            url: canonicalPath(`/blogs/${post.slug}`),
            mainEntityOfPage: canonicalPath(`/blogs/${post.slug}`),
            // A named human author, not the Organization. Google's guidance
            // for E-E-A-T expects articles to be attributed to a person with
            // a resolvable identity — which the Person node in the graph
            // provides via sameAs links.
            author: { "@id": `${canonicalPath("/")}#founder` },
            publisher: { "@id": `${canonicalPath("/")}#organization` },
            articleSection: post.category,
            // wordCountOf(), not content.join(" ") — `content` is a
            // ContentBlock[] of objects, so joining it stringified each block
            // to "[object Object]" and reported the number of blocks (~40) as
            // the word count. Hydration replaces the prerendered JSON-LD, so
            // this wrong number was overwriting the correct one from the
            // build. The helper also excludes code samples, as the prerenderer
            // does, keeping the two graphs identical.
            wordCount: wordCountOf(post),
            inLanguage: "en",
          },
          breadcrumbNodeFor([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blogs" },
            { name: post.title, path: `/blogs/${post.slug}` },
          ]),
            // Mirrors the FAQPage the prerenderer emits for posts with an
            // on-page FAQ section, so hydration doesn't drop it.
            ...(faqs.length ? [faqNodeFor(faqs)] : []),
          ]
        )
      : undefined,
  });

  if (!post) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navigation />
        <main id="main-content" className="container mx-auto px-6 py-32 text-center">
          <h1 className="text-4xl font-bold mb-4">Article Not Found</h1>
          <Button onClick={() => navigate("/blogs")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Blog
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const offer = CLOSING_OFFER[isTechnicalPost(post) ? "technical" : "business"];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      <main id="main-content" className="pt-20">
        <article className={`${NAV_ALIGNED} py-6 md:py-10`}>
          <Button asChild variant="ghost" className="mb-4 -ml-4 md:mb-6">
            <Link to="/blogs">
              <ArrowLeft className="h-4 w-4" />
              Back to Blog
            </Link>
          </Button>

          {/* Cover beside the title rather than under it. Full width, it pushed
              the first paragraph below the first screen on every device; the
              photo is decoration, so on phones it goes entirely. */}
          <header
            className="mb-8 grid gap-x-12 border-b border-border/60 pb-8 md:grid-cols-[minmax(0,1fr)_16rem]
              md:items-center lg:mb-12 lg:grid-cols-[minmax(0,1fr)_24rem] lg:pb-10 xl:gap-x-16"
          >
            <div>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-4">
                <Badge>{post.category}</Badge>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {new Date(post.publishedAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {readTimeOf(post)}
                </span>
              </div>

              <h1 className="text-balance text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
                {post.title}
              </h1>
              <p className="max-w-2xl text-base md:text-lg text-muted-foreground leading-relaxed mb-6">
                {post.excerpt}
              </p>

              {/* Visible byline. The BlogPosting schema already names an author,
                  but nothing on the rendered page did — so a human (or an AI
                  summarising the page) had no attribution to read. E-E-A-T is
                  judged on what's visible, not only on markup. */}
              <div className="flex items-center gap-3">
                <div
                  aria-hidden="true"
                  className="w-11 h-11 rounded-full bg-primary
                    flex items-center justify-center text-primary-foreground text-sm font-bold flex-shrink-0"
                >
                  MS
                </div>
                <div className="text-sm">
                  <p className="font-bold">
                    <Link to="/about" className="hover:text-primary transition-colors">
                      Muhammad Mubashar Shahzad
                    </Link>
                  </p>
                  <p className="text-muted-foreground">
                    Founder &amp; lead developer at WebDevStudio — React, TypeScript and MERN
                  </p>
                </div>
              </div>
            </div>

            <picture className="hidden md:block">
              <source media="(max-width: 767px)" srcSet={EMPTY_IMAGE} />
              <img
                src={optimizedImage(post.coverImage)}
                alt={post.title}
                width={CARD_IMAGE.width}
                height={CARD_IMAGE.height}
                loading="eager"
                fetchPriority="high"
                className="w-full aspect-video object-cover rounded-2xl"
              />
            </picture>
          </header>

          <div
            className="lg:grid lg:grid-cols-[14rem_minmax(0,42rem)] lg:gap-12
              xl:grid-cols-[16rem_minmax(0,42rem)] xl:gap-16"
          >
            <ArticleContentsSidebar headings={contents} />

            {/* 42rem at 18px is about 72 characters a line. */}
            <div className="mx-auto max-w-2xl lg:mx-0">
              <ArticleContentsDisclosure headings={contents} />

              {/* The offer, above the fold of the body rather than after it.
                  The closing CTA stays where it is — this catches the reader who
                  already knows what they want and shouldn't have to earn it by
                  finishing the article. */}
              {post.serviceCta && (
                <div
                  className="rounded-2xl border border-primary/25 bg-primary/[0.06] p-5 md:p-6 mb-10
                    flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <p className="text-sm md:text-[15px] text-foreground/90 leading-relaxed flex-1">
                    {post.serviceCta.text}
                  </p>
                  <Button asChild className="h-11 rounded-xl font-bold flex-shrink-0">
                    <Link to={post.serviceCta.href}>{post.serviceCta.label}</Link>
                  </Button>
                </div>
              )}

              {/* Structured blocks rather than plain paragraphs, so posts can carry
                  headings, lists and code. Headings render as h2 — the page h1 is
                  the title above, so this keeps the outline correct. */}
              <div className="max-w-none">
                {post.content.map((block, i) => {
                  switch (block.type) {
                    case "h2":
                      return (
                        <h2
                          key={i}
                          id={ids[i]}
                          className="text-balance text-2xl md:text-3xl font-extrabold tracking-tight mt-12 mb-4 scroll-mt-24"
                        >
                          {block.text}
                        </h2>
                      );
                    case "h3":
                      return (
                        <h3
                          key={i}
                          id={ids[i]}
                          className="text-balance text-xl md:text-2xl font-bold tracking-tight mt-9 mb-3 scroll-mt-24"
                        >
                          {block.text}
                        </h3>
                      );
                    case "p":
                      return (
                        <p key={i} className="text-base md:text-lg md:leading-relaxed text-foreground/90 leading-relaxed mb-5">
                          {renderInline(block.text)}
                        </p>
                      );
                    case "list":
                      return (
                        <ul key={i} className="mb-6 space-y-2.5">
                          {block.items.map((item) => (
                            <li key={item} className="flex items-start gap-3 text-base md:text-lg md:leading-relaxed text-foreground/90 leading-relaxed">
                              <span
                                aria-hidden="true"
                                className="mt-2.5 md:mt-3 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0"
                              />
                              <span>{renderInline(item)}</span>
                            </li>
                          ))}
                        </ul>
                      );
                    case "table": {
                      // Short labels ("$8,000–$15,000") read better unbroken; the
                      // decision tables put whole sentences here and must wrap.
                      const shortLabels = block.rows.every(([first]) => first.length <= 20);
                      return (
                        <figure key={i} className="mb-6">
                          {/* On phones each row becomes a labelled block, because a
                              three-column price table hid its last column off the
                              edge. The roles are explicit because display:block
                              strips a table's semantics in some browsers. Labels
                              come from data-label so the text isn't in the page
                              twice. */}
                          <div className="overflow-x-auto rounded-xl border border-border">
                            <table role="table" className="block w-full text-sm tabular-nums border-collapse sm:table">
                              <thead role="rowgroup" className="sr-only sm:not-sr-only">
                                <tr role="row" className="bg-muted/50">
                                  {block.headers.map((h, c) => (
                                    <th
                                      key={c}
                                      role="columnheader"
                                      scope="col"
                                      className="text-left align-bottom font-bold px-4 py-3 border-b border-border"
                                    >
                                      {h}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody role="rowgroup" className="block sm:table-row-group">
                                {block.rows.map((row, r) => (
                                  <tr
                                    key={r}
                                    role="row"
                                    className="block space-y-2 border-b border-border p-4 last:border-0 sm:table-row"
                                  >
                                    {row.map((cell, c) => (
                                      <td
                                        key={c}
                                        role="cell"
                                        data-label={block.headers[c]}
                                        className={`block leading-relaxed sm:table-cell sm:px-4 sm:py-3 sm:align-top
                                          before:block before:text-xs before:font-normal before:text-muted-foreground
                                          before:content-[attr(data-label)] sm:before:hidden ${
                                            c === 0
                                              ? `font-semibold text-foreground ${shortLabels ? "sm:whitespace-nowrap" : ""}`
                                              : "text-foreground/90"
                                          }`}
                                      >
                                        {renderInline(cell)}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          {block.caption && (
                            <figcaption className="mt-2 text-xs text-muted-foreground">
                              {block.caption}
                            </figcaption>
                          )}
                        </figure>
                      );
                    }
                    case "code":
                      return (
                        <div key={i} className="mb-6 rounded-xl border border-border/50 overflow-hidden bg-[hsl(224,32%,10%)]">
                          <div className="flex items-center justify-between px-4 py-2 border-b border-white/10">
                            <span className="text-[11px] font-mono uppercase tracking-wider text-white/40">
                              {block.lang}
                            </span>
                          </div>
                          {/* overflow-x-auto on the pre keeps long lines scrollable
                              inside the block instead of widening the page. */}
                          <pre className="overflow-x-auto p-4 text-[13px] leading-relaxed">
                            <code className="font-mono text-white/85 whitespace-pre">{block.code}</code>
                          </pre>
                        </div>
                      );
                  }
                })}
              </div>

              {/* The closing offer, with the links from every article to the
                  commercial pages that an audit found missing. No prices here: this
                  renders on every post, and a USD figure would break the EUR-only
                  Cyprus articles. /services is the single source of truth. */}
              <section className="mt-14 rounded-2xl bg-primary/[0.06] p-6 md:p-8">
                <h2 className="mb-2 text-balance text-2xl font-extrabold">{offer.heading}</h2>
                <p className="mb-6 text-foreground/90 leading-relaxed">{offer.text}</p>
                <div className="flex flex-col gap-x-6 gap-y-3 sm:flex-row sm:items-center">
                  <Button asChild className="h-11 rounded-xl font-bold">
                    <Link to="/contact">{offer.button}</Link>
                  </Button>
                  <Link to="/services" className={`inline-flex min-h-11 items-center text-sm ${INLINE_LINK}`}>
                    See services and pricing
                  </Link>
                  <Link to="/projects" className={`inline-flex min-h-11 items-center text-sm ${INLINE_LINK}`}>
                    See recent work
                  </Link>
                </div>
              </section>

              {/* Post-to-post links, scored by shared tags and category — see
                  relatedPosts(). Before this, every article's only inbound path
                  was /blogs, so the archive had no cluster structure for a
                  crawler to follow and a finished reader had nowhere to go. */}
              <nav aria-labelledby="keep-reading" className="mt-14">
                <div className="mb-4 flex items-center justify-between gap-4">
                  <h2 id="keep-reading" className="text-2xl font-extrabold">
                    Keep reading
                  </h2>
                  <Link to="/blogs" className={`inline-flex min-h-11 items-center text-sm ${INLINE_LINK}`}>
                    All guides
                  </Link>
                </div>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {related.map((r) => (
                    <li key={r.slug}>
                      <Link
                        to={`/blogs/${r.slug}`}
                        className="group block h-full p-4 rounded-xl border border-border
                          hover:border-primary/50 hover:bg-muted/40 transition-colors"
                      >
                        <span className="block font-semibold leading-snug group-hover:text-primary transition-colors">
                          {r.title}
                        </span>
                        <span className="block text-xs text-muted-foreground mt-2">
                          {r.category} · {readTimeOf(r)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default BlogDetail;
