import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ExternalLink, Github, ArrowRight, Layers, FolderOpen } from "lucide-react";
import { useIntersectionObserver } from "@/hooks/use-intersection-observer";
import { NAV_ALIGNED } from "@/lib/layout";
import { CARD_IMAGE, optimizedImage } from "@/lib/images";
import {
  API_BASE_URL,
  mergeProjects,
  projectImageUrl,
  projectPath,
  projectRepoUrl,
  STATIC_PROJECTS,
  type Project,
  type ProjectType,
} from "@/data/projects";

const TYPE: Record<string, { label: string; bg: string; text: string; border: string; dot: string }> = {
  MERN:  { label: "MERN",  bg: "bg-emerald-500/12", text: "text-emerald-600 dark:text-emerald-400", border: "border-emerald-500/25", dot: "bg-emerald-500" },
  React: { label: "React", bg: "bg-sky-500/12",     text: "text-sky-600 dark:text-sky-400",         border: "border-sky-500/25",     dot: "bg-sky-500" },
  Node:  { label: "Node",  bg: "bg-green-500/12",   text: "text-green-700 dark:text-green-400",     border: "border-green-500/25",   dot: "bg-green-500" },
  Other: { label: "Other", bg: "bg-accent/12",      text: "text-accent",                                 border: "border-accent/25",      dot: "bg-accent" },
};

const FILTERS: { value: ProjectType | "all"; label: string }[] = [
  { value: "all",   label: "All Projects" },
  { value: "MERN",  label: "MERN" },
  { value: "React", label: "React" },
  { value: "Node",  label: "Node.js" },
  { value: "Other", label: "Other" },
];

interface ProjectsProps {
  compactHeader?: boolean;
  /**
   * Set on /projects, where this section sits directly under the page header
   * and the first card cover is the LCP element. See `initialVisible` in
   * use-intersection-observer.tsx for why the reveal has to be skipped there.
   */
  aboveFold?: boolean;
}

export const Projects = ({ compactHeader = false, aboveFold = false }: ProjectsProps) => {
  const [filter, setFilter] = useState<ProjectType | "all">("all");
  const [projects, setProjects] = useState<Project[]>(STATIC_PROJECTS);
  // false, not true: STATIC_PROJECTS is already populated on the first render,
  // so starting in a loading state made the prerenderer capture six empty
  // skeleton cards instead of the portfolio. The API fetch below merges in
  // any additional projects without ever showing a skeleton over real content.
  const [loading, setLoading] = useState(false);
  const [ref, isVisible] = useIntersectionObserver({
    threshold: 0.05,
    initialVisible: aboveFold,
  });

  const filtered = filter === "all" ? projects : projects.filter((p) => p.type === filter);

  useEffect(() => {
    // No backend configured — skip the request entirely. Firing it anyway
    // guaranteed a failed round trip and a console error on every visit, for
    // a result identical to the static data already rendered.
    if (!API_BASE_URL) return;

    let cancelled = false;
    (async () => {
      try {
        const r = await fetch(`${API_BASE_URL}/api/projects`);
        if (!r.ok) throw new Error();
        const merged = mergeProjects(await r.json());
        if (!cancelled) setProjects(merged);
      } catch {
        // Keep the static list already on screen rather than clearing it.
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <section id="projects" className={`relative overflow-hidden ${compactHeader ? "py-24" : "py-32"}`}>
      <div className="absolute inset-0 bg-surface-alt pointer-events-none" />
      <div className="absolute inset-0 dot-grid opacity-[0.15] pointer-events-none" />
      <div className="absolute -top-64 left-1/3 w-[800px] h-[800px] bg-primary/8 rounded-full blur-[160px] pointer-events-none" />

      <div ref={ref} className={`${NAV_ALIGNED} relative z-10`}>
        {compactHeader && (
          /* Keeps the heading outline intact when the visible section
             heading is hidden — the card <h3>s would otherwise follow
             the page <h1> directly and skip a level. */
          <h2 className="sr-only">Selected projects</h2>
        )}

        {!compactHeader && (
          <div className={`text-center mb-12 md:mb-20 transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}>
            <div className="section-label mb-5 md:mb-8">
              <FolderOpen className="h-5 w-5" />
              Portfolio
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold mb-4 md:mb-6 tracking-tight">
              Featured{" "}
              <span className="text-primary">Projects</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
              A curated selection of web applications showcasing expertise in modern technologies and real-world problem solving.
            </p>
          </div>
        )}

        {/* flex-wrap, not inline-flex: five px-6 pills measure ~550px, so on a
            375px screen the row overflowed its centred container on both sides
            and the section's overflow-hidden clipped the outer filters off the
            screen entirely — they were unreachable, not just cut off. */}
        <div className={`flex justify-center mb-10 md:mb-16 transition-all duration-700 delay-100 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="flex flex-wrap justify-center items-center gap-1.5 p-2 max-w-full
            rounded-2xl bg-card border border-border/50 shadow-card">
            {FILTERS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                className={`inline-flex items-center min-h-11 px-4 sm:px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${
                  filter === value
                    ? "bg-primary text-primary-foreground shadow-sm shadow-primary/40 scale-[1.03]"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {loading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden border border-border/40 bg-card">
                <div className="aspect-video shimmer" />
                <div className="p-6 space-y-4">
                  <div className="h-6 shimmer rounded-lg w-3/4" />
                  <div className="h-4 shimmer rounded-lg" />
                  <div className="h-4 shimmer rounded-lg w-5/6" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 [&>article:last-child:nth-child(3n+2)]:lg:col-start-2">
            {filtered.map((project, i) => {
              const tc = TYPE[project.type] ?? TYPE.Other;
              const detailPath = projectPath(project);
              const repoUrl = projectRepoUrl(project);
              // The first row is above the fold, and on /projects the first
              // card's cover IS the LCP element. Lazy-loading it deferred
              // discovery until layout resolved — a measured ~317ms of pure
              // delay added to that page's own LCP. Cards further down keep
              // lazy loading, which is what the attribute is actually for.
              // Only when the grid itself is above the fold: on the homepage it
              // sits far below the hero, and eager/high-priority covers there
              // competed with the hero image (the mobile LCP) for bandwidth.
              const isAboveFold = aboveFold && i < 2;

              return (
                <article
                  key={project._id}
                  className={`tilt-card group relative flex flex-col rounded-2xl overflow-hidden
                    border border-border/50 bg-card shadow-card
                    hover:border-primary/40 hover:shadow-card-hover
                    ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}`}
                  style={{ transitionDelay: `${i * 80}ms` }}
                >
                  <Link to={detailPath} className="block relative overflow-hidden aspect-[16/9] bg-muted/30 flex-shrink-0">
                    {project.image ? (
                      <img
                        src={optimizedImage(projectImageUrl(project.image))}
                        /* Names the link's destination, not the picture. The
                           cover is stock art, so the old "— illustrative cover
                           image" told a screen-reader user only that the image
                           is filler — repeated once per card. ProjectDetail
                           solved the same problem with alt="", but that works
                           there because the image is decorative and standalone.
                           Here the image IS the link, so an empty alt would
                           leave every card's link named by the hover overlay
                           ("View case study") and indistinguishable from the
                           other five. */
                        alt={`${project.title} case study`}
                        width={CARD_IMAGE.width}
                        height={CARD_IMAGE.height}
                        loading={isAboveFold ? "eager" : "lazy"}
                        fetchPriority={isAboveFold ? "high" : undefined}
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.08]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary/8">
                        <Layers className="h-14 w-14 text-primary/20" />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                    <div className="absolute top-3 left-3 z-10">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border backdrop-blur-md ${tc.bg} ${tc.text} ${tc.border}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${tc.dot}`} />
                        {tc.label}
                      </span>
                    </div>

                    <div className="absolute inset-0 z-10 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-400 pointer-events-none">
                      <span className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-xl">
                        <ExternalLink className="h-3.5 w-3.5" /> View case study
                      </span>
                    </div>
                  </Link>

                  <div className="flex flex-col flex-1 p-6">
                    <h3 className="text-base font-bold mb-2 group-hover:text-primary transition-colors leading-snug">
                      <Link to={detailPath}>{project.title}</Link>
                    </h3>
                    <p className="text-muted-foreground text-sm mb-4 line-clamp-2 leading-relaxed">
                      {project.description}
                    </p>

                    <div className="mt-auto flex flex-wrap gap-1.5 mb-5">
                      {project.technologies.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-0.5 rounded-full text-xs md:text-xs font-semibold bg-muted/70 text-muted-foreground border border-border/40"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.technologies.length > 4 && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs md:text-xs font-semibold bg-muted/70 text-muted-foreground border border-border/40">
                          +{project.technologies.length - 4}
                        </span>
                      )}
                    </div>

                    <div className="flex gap-2 pt-5 md:pt-6 border-t border-border/35">
                      {/* Only a link to THIS project's repo. The six static
                          case studies all pointed at the GitHub profile, so
                          the button promised code and delivered a listing. */}
                      {repoUrl && (
                        <Button size="sm" variant="ghost" className="flex-1 h-11 md:h-9 text-xs font-bold hover:bg-muted/70 gap-1.5 rounded-xl" asChild>
                          <a href={repoUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                            <Github className="h-3.5 w-3.5" /> GitHub
                          </a>
                        </Button>
                      )}
                      <Button
                        size="sm"
                        className={`${repoUrl ? "flex-1" : "w-full"} h-11 md:h-9 text-xs font-bold shadow-sm shadow-primary/20 gap-1.5 rounded-xl`}
                        asChild
                      >
                        <Link to={detailPath}>
                          <ArrowRight className="h-3.5 w-3.5" /> Case study
                        </Link>
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Homepage only. `compactHeader` is set exactly where this section is
            already the whole page (/projects), and there "Browse All Projects"
            pointed at the URL the visitor was standing on — a dead end at the
            bottom of the portfolio. The page's own CTA follows immediately
            after, so nothing needs to replace it. */}
        {!loading && !compactHeader && filtered.length > 0 && (
          <div className={`text-center mt-10 md:mt-12 transition-all duration-700 delay-500 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <Link to="/projects">
              <Button variant="outline" size="lg" className="px-10 h-12 border-border/55 hover:border-primary/45 hover:bg-primary/5 font-bold group gap-2.5 rounded-2xl shadow-card">
                Browse All Projects
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform duration-200" />
              </Button>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};
