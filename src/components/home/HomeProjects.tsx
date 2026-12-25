import { Link } from "react-router-dom";
import { findStaticProject, projectPath, STATIC_PROJECTS } from "@/data/projects";
import { CARD_IMAGE, optimizedImage } from "@/lib/images";
import { NAV_ALIGNED } from "@/lib/layout";
import { SectionHeading } from "./SectionHeading";
import { CARD, CARD_LINK } from "./styles";

/** The three on the homepage, in order. /projects has them all. */
const picks: { slug: string; image?: { src: string; srcSet: string; alt: string } }[] = [
  {
    slug: "mk-nails-beauty",
    // The hero already shows this website's first screen, so show another part.
    image: {
      src: "/images/mk-nails-beauty/services-640.webp",
      srcSet:
        "/images/mk-nails-beauty/services-640.webp 640w, /images/mk-nails-beauty/services-1176.webp 1176w",
      alt: "Treatments on the MK Nails & Beauty website: laser hair removal, manicure and pedicure",
    },
  },
  { slug: "hospital-management-system" },
  { slug: "software-house-website" },
];

// Throws on a renamed slug, so it fails the build instead of shipping a 404.
const featured = picks.map(({ slug, image }) => {
  const project = findStaticProject(slug);
  if (!project) throw new Error(`Homepage: no case study with slug "${slug}"`);
  return { project, image };
});

export const HomeProjects = () => (
  <section id="projects" className="scroll-mt-16 py-10 md:py-14">
    <div className={NAV_ALIGNED}>
      <SectionHeading
        label="Recent work"
        title="Case studies"
        link={{ to: "/projects", text: `Browse all ${STATIC_PROJECTS.length} projects` }}
      />

      <ul className="grid gap-5 md:grid-cols-3">
        {featured.map(({ project, image }) => (
          <li
            key={project.slug}
            className={`${CARD} group relative transition-colors hover:border-primary/50`}
          >
            <div className="aspect-[16/10] overflow-hidden rounded-t-2xl border-b border-border bg-muted">
              <img
                // The other covers are stock photos: decorative, so no alt text.
                {...(image ?? { src: optimizedImage(project.image), alt: "" })}
                sizes={image && "(min-width: 1360px) 414px, (min-width: 768px) 31vw, calc(100vw - 3rem)"}
                width={image ? 1176 : CARD_IMAGE.width}
                height={image ? 735 : CARD_IMAGE.height}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-5 lg:p-6">
              <h3 className="text-lg leading-snug">
                <Link to={projectPath(project)} className={CARD_LINK}>
                  {project.title}
                </Link>
              </h3>
              <p className="mt-1.5 text-pretty text-sm leading-relaxed text-muted-foreground">
                {project.subtitle}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
