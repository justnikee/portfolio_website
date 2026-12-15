import Link from "next/link";
import { PixelIcon } from "@/components/shared/pixel-icon";
import { ArrowUpRight } from "@/components/shared/site-icons";
import { experienceConfig, experienceSectionConfig } from "@/config/experience";
import { projectsConfig } from "@/config/projects";

const entries = experienceConfig
  .filter((item) => item.enabled !== false)
  .sort((a, b) => a.order - b.order);

export function Experience() {
  if (!entries.length) return null;

  return (
    <section aria-labelledby="experience-title" className="border-t border-dashed pt-6">
      <h2 id="experience-title" className="section-heading">
        {experienceSectionConfig.title}
      </h2>
      <ul className="divide-y border-b">
        {entries.map((item) => (
          <li key={item.id} className="flex items-start gap-3 px-6 py-4 sm:gap-4">
            <PixelIcon symbol={`art-${item.icon}`} className="mt-1 size-7 shrink-0 sm:size-8" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h3 className="text-sm font-medium">{item.role}</h3>
                <span className="font-mono text-[11px] text-muted-foreground">{item.period}</span>
              </div>
              <p className="mt-0.5 flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                {item.projects ? item.projects.map((id) => {
                  const project = projectsConfig.find((p) => p.id === id);
                  if (!project || project.enabled === false) return null;
                  return (
                    <Link
                      key={id}
                      href={`/project/${id}`}
                      className="inline-flex items-center gap-1 hover:text-foreground hover:underline focus-visible:underline"
                    >
                      {project.title}
                      <ArrowUpRight className="size-2.5" />
                    </Link>
                  );
                }) : item.company}
              </p>
              <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground">
                {item.summary}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
