import type { ContentBlock } from "@/data/blogs";

export interface ArticleHeading {
  id: string;
  text: string;
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * An anchor id for every h2/h3, in the same positions as `content`
 * (undefined for other blocks).
 *
 * Repeated headings get -2, -3: the hourly-vs-fixed-price post asks "What it
 * protects" once per pricing model, and duplicate ids would send both contents
 * links to the first one.
 */
export function headingIds(content: ContentBlock[]): (string | undefined)[] {
  const used = new Map<string, number>();
  return content.map((block) => {
    if (block.type !== "h2" && block.type !== "h3") return undefined;
    const base = slugify(block.text) || "section";
    const count = (used.get(base) ?? 0) + 1;
    used.set(base, count);
    return count === 1 ? base : `${base}-${count}`;
  });
}
