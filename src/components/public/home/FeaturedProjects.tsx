import { Badge, Button, Panel } from "@/components/ui";
import { ProjectGallery } from "@/components/public/ProjectGallery";
import { getProjectAction } from "@/components/public/project-utils";
import type { Project } from "@/types/portfolio";

export interface FeaturedProjectsProps {
  projects: Project[];
}

export function FeaturedProjects({ projects }: FeaturedProjectsProps) {
  return (
    <section className="site-container border-t border-border py-16 lg:py-24">
      <div className="mb-10 flex flex-col gap-3">
        <Badge variant="category-tag">Featured work</Badge>
        <h2 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">
          Two projects that show how I work.
        </h2>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        {projects.map((project) => {
          const action = getProjectAction(project);
          return (
            <Panel key={project.id} as="article" padding="none" className="overflow-hidden">
              <ProjectGallery project={project} className="p-4 pb-0" />
              <div className="flex flex-col items-start gap-4 p-6">
                <Badge variant="slot">
                  Slot {String(project.featuredHomeSlot).padStart(2, "0")}
                </Badge>
                <h3 className="text-xl font-semibold text-text">{project.name}</h3>
                <p className="text-sm leading-relaxed text-text-muted">
                  {project.description}
                </p>
                {action && (
                  <Button
                    href={action.url}
                    variant="outline-pill"
                    size="sm"
                    showArrow
                    className="mt-auto"
                  >
                    {action.label}
                  </Button>
                )}
              </div>
            </Panel>
          );
        })}
      </div>
    </section>
  );
}
