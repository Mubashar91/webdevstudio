/** Class strings shared by the homepage sections and the maintenance page. */

/** Small label above a section heading. */
export const LABEL = "mb-2 text-sm font-semibold uppercase tracking-[0.1em]";

export const HEADING = "text-balance text-3xl font-extrabold tracking-tight md:text-4xl";

export const CARD = "rounded-2xl border border-border bg-card";

/**
 * Makes the whole card clickable from the link in its heading, so the link's
 * name is the heading and not every word on the card. The card needs
 * `relative` and no `overflow-hidden`, which would hide the focus ring.
 */
export const CARD_LINK =
  "after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:after:ring-2 focus-visible:after:ring-primary";

/** Text link followed by an arrow icon. */
export const ARROW_LINK =
  "inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline [&_svg]:size-4 [&_svg]:shrink-0";

/** Link inside a sentence or a small heading. */
export const INLINE_LINK =
  "text-primary underline decoration-primary/35 underline-offset-4 hover:decoration-primary";

/** Main button on a teal closing panel, which turns dark in dark mode. */
export const WHITE_BUTTON =
  "bg-white px-5 text-sm font-bold text-primary shadow-none hover:bg-white/90 focus-visible:ring-white focus-visible:ring-offset-primary dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90 dark:focus-visible:ring-primary dark:focus-visible:ring-offset-card sm:px-6 sm:text-base";
