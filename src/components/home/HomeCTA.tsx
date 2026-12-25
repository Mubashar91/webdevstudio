import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { contactAbout } from "@/lib/enquiry";
import { NAV_ALIGNED } from "@/lib/layout";
import { HEADING } from "./styles";

/** The other pages close on components/CTA.tsx. Keep the promises the same. */
export const HomeCTA = () => (
  <section aria-labelledby="home-cta" className="pb-16 pt-10 md:pb-24 md:pt-14">
    <div className={NAV_ALIGNED}>
      <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-7 rounded-2xl bg-primary px-6 py-10 text-white dark:border dark:border-border dark:bg-card sm:px-10 md:py-14 lg:px-12">
        <div className="min-w-0 flex-[1_1_26rem]">
          <h2 id="home-cta" className={HEADING}>
            Ready to build something great?
          </h2>
          <p className="mt-4 max-w-xl leading-relaxed text-white/90 dark:text-muted-foreground sm:text-lg sm:leading-relaxed">
            A free 30-minute call, a reply within 24&nbsp;hours, and a start within 1&nbsp;week.
            Revisions are written into the scope.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            asChild
            size="lg"
            className="bg-white px-5 text-sm font-bold text-primary shadow-none hover:bg-white/90 focus-visible:ring-white focus-visible:ring-offset-primary dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90 dark:focus-visible:ring-primary dark:focus-visible:ring-offset-card sm:px-6 sm:text-base"
          >
            <Link to="/contact" state={contactAbout("call")}>
              Book a free 30-min call
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-white/50 bg-transparent px-5 text-sm font-bold text-white hover:border-white hover:bg-black/15 focus-visible:ring-white focus-visible:ring-offset-primary dark:hover:bg-white/10 dark:focus-visible:ring-primary dark:focus-visible:ring-offset-card sm:px-6 sm:text-base"
          >
            <Link to="/contact">Send a message</Link>
          </Button>
        </div>
      </div>
    </div>
  </section>
);
