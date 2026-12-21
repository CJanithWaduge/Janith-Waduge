import { ProjectsExplorer } from "@/components/public/projects/ProjectsExplorer";
import { getPublicCategories, getPublicProjects } from "@/lib/queries";

export default async function ProjectsPage() {
  const [projects, categories] = await Promise.all([
    getPublicProjects(),
    getPublicCategories(),
  ]);

  return <ProjectsExplorer projects={projects} categories={categories} />;
}
