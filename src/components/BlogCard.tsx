import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BlogMeta } from "@/data/blog-index";
import { CARD_IMAGE, optimizedImage, SCHEMA_IMAGE, schemaImage } from "@/lib/images";

const PostMeta = ({ post }: { post: BlogMeta }) => (
  <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
    <span className="inline-flex items-center gap-1">
      <Calendar className="h-3.5 w-3.5" />
      {new Date(post.publishedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      })}
    </span>
    <span className="inline-flex items-center gap-1">
      <Clock className="h-3.5 w-3.5" />
      {post.readTime}
    </span>
  </div>
);

const CategoryBadge = ({ category }: { category: string }) => (
  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-xs font-bold bg-primary/90 text-primary-foreground">
    {category}
  </span>
);

interface BlogCardProps {
  post: BlogMeta;
  className?: string;
  style?: CSSProperties;
}

/** Standard post card: the homepage teaser and the /blogs grid. */
export const BlogCard = ({ post, className = "", style }: BlogCardProps) => (
  <article
    className={`tilt-card group flex flex-col rounded-2xl overflow-hidden border border-border/50 bg-card shadow-card
      hover:border-primary/40 hover:shadow-card-hover ${className}`}
    style={style}
  >
    <Link to={`/blogs/${post.slug}`} className="block relative aspect-[16/9] overflow-hidden">
      <img
        src={optimizedImage(post.coverImage)}
        alt={post.title}
        width={CARD_IMAGE.width}
        height={CARD_IMAGE.height}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />
      <CategoryBadge category={post.category} />
    </Link>

    <div className="flex flex-col flex-1 p-6">
      <PostMeta post={post} />

      <h3 className="text-balance text-lg font-bold leading-snug mb-2 group-hover:text-primary transition-colors xl:text-xl xl:leading-snug">
        <Link to={`/blogs/${post.slug}`}>{post.title}</Link>
      </h3>
      <p className="text-muted-foreground text-sm mb-5 line-clamp-3 leading-relaxed">
        {post.excerpt}
      </p>

      <Button size="sm" variant="ghost" className="mt-auto w-fit h-11 md:h-9 text-xs font-bold gap-1.5 rounded-xl" asChild>
        <Link to={`/blogs/${post.slug}`}>
          Read article
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </Button>
    </div>
  </article>
);

/** The one large post that opens /blogs. Its image is the page's LCP element. */
export const FeaturedBlogCard = ({ post }: { post: BlogMeta }) => (
  <article
    className="group grid overflow-hidden rounded-2xl border border-border/50 bg-card shadow-card transition-colors
      hover:border-primary/40 lg:grid-cols-[1.35fr_1fr]"
  >
    <Link to={`/blogs/${post.slug}`} className="relative block aspect-[16/9] overflow-hidden">
      <img
        src={optimizedImage(schemaImage(post.coverImage))}
        alt={post.title}
        width={SCHEMA_IMAGE.width}
        height={SCHEMA_IMAGE.height}
        className="h-full w-full object-cover"
        loading="eager"
        fetchPriority="high"
      />
      <CategoryBadge category={post.category} />
    </Link>

    <div className="flex flex-col justify-center p-6 md:p-8 lg:p-10">
      <PostMeta post={post} />
      <h3 className="mb-3 text-balance text-2xl font-extrabold leading-tight transition-colors group-hover:text-primary md:text-3xl">
        <Link to={`/blogs/${post.slug}`}>{post.title}</Link>
      </h3>
      <p className="mb-6 leading-relaxed text-muted-foreground">{post.excerpt}</p>
      <Button asChild className="h-11 w-fit rounded-xl font-bold">
        <Link to={`/blogs/${post.slug}`}>
          Read the guide
          <ArrowRight className="h-4 w-4" />
        </Link>
      </Button>
    </div>
  </article>
);
