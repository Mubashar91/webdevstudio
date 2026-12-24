/**
 * Page container whose edges line up with the logo and Contact button in
 * Navigation at every width.
 *
 * Navigation nests a 1280px column inside a padded `container`, while most
 * sections use `container px-6` on its own, which starts 36px further left on
 * a wide screen. This is the same 1280px column plus the same padding, as one
 * element: 80rem + 2 × 2.5rem = 85rem.
 */
export const NAV_ALIGNED = "mx-auto w-full max-w-[85rem] px-6 sm:px-8 lg:px-10";
