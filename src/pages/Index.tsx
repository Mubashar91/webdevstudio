import { Navigation } from "@/components/Navigation";
import { Hero } from "@/components/Hero";
import { HomeStats } from "@/components/home/HomeStats";
import { HomeTestimonials } from "@/components/home/HomeTestimonials";
import { HomeServices } from "@/components/home/HomeServices";
import { HomeProjects } from "@/components/home/HomeProjects";
import { HomeRemote } from "@/components/home/HomeRemote";
import { HomePricing } from "@/components/home/HomePricing";
import { HomeCTA } from "@/components/home/HomeCTA";
import { Blogs } from "@/components/Blogs";
import { Footer } from "@/components/Footer";
import { useSEO } from "@/hooks/use-seo";
import { canonicalPath, pageGraph, routeMeta } from "@/lib/seo";

const meta = routeMeta("/")!;

const Index = () => {
  useSEO({
    title: meta.title,
    description: meta.description,
    canonical: canonicalPath("/"),
    // One connected @graph (Organization + Person + WebSite + WebPage),
    // identical to what scripts/prerender.mjs bakes into the static HTML.
    // The previous ProfilePage node was the wrong type for a business
    // homepage and was not linked to any other entity.
    structuredData: pageGraph("/"),
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      <main id="main-content">
        <Hero />
        <HomeStats />
        {/* Shows nothing until src/data/testimonials.ts has a verified quote. */}
        <HomeTestimonials />
        <HomeServices />
        <HomeProjects />
        <HomeRemote />
        <HomePricing />
        <Blogs />
        <HomeCTA />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
