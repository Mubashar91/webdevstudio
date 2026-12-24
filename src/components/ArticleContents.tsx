import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { ArticleHeading } from "@/lib/article-headings";

interface ArticleContentsProps {
  headings: ArticleHeading[];
}

/** How far down the viewport a heading counts as "the section being read". */
const READING_LINE = 0.25;

function useActiveHeading(headings: ArticleHeading[]): string | undefined {
  const [activeId, setActiveId] = useState<string>();

  useEffect(() => {
    const elements = headings
      .map(({ id }) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    // Fires only when a heading crosses the reading line, so there is no
    // scroll listener running on every frame.
    const observer = new IntersectionObserver(
      () => {
        const line = window.innerHeight * READING_LINE;
        const passed = elements.filter((el) => el.getBoundingClientRect().top <= line);
        setActiveId(passed[passed.length - 1]?.id);
      },
      { rootMargin: `0px 0px -${(1 - READING_LINE) * 100}% 0px` }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  return activeId;
}

/** Sticky contents list beside the article. Desktop only. */
export const ArticleContentsSidebar = ({ headings }: ArticleContentsProps) => {
  const activeId = useActiveHeading(headings);

  return (
    <nav
      aria-labelledby="article-contents-heading"
      className="sticky top-24 hidden max-h-[calc(100vh-7rem)] self-start overflow-y-auto pb-2 lg:block"
    >
      <p id="article-contents-heading" className="mb-3 text-sm font-bold">
        In this guide
      </p>
      <ol className="border-l border-border">
        {headings.map(({ id, text }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={activeId === id ? "location" : undefined}
              className={`-ml-px block border-l py-1.5 pl-4 pr-2 text-sm leading-snug transition-colors
                focus-visible:ring-inset focus-visible:ring-offset-0
                ${
                  activeId === id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
            >
              {text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
};

/** Collapsed contents list above the article, below the lg breakpoint. */
export const ArticleContentsDisclosure = ({ headings }: ArticleContentsProps) => (
  <details className="group mb-8 rounded-xl border border-border bg-card lg:hidden">
    <summary
      className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4
        text-sm font-bold [&::-webkit-details-marker]:hidden"
    >
      In this guide
      <ChevronDown
        aria-hidden="true"
        className="size-4 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
      />
    </summary>
    <nav aria-label="In this guide">
      <ol className="border-t border-border px-4 py-2">
        {headings.map(({ id, text }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className="flex min-h-11 items-center text-sm leading-snug text-muted-foreground hover:text-foreground"
            >
              {text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  </details>
);
