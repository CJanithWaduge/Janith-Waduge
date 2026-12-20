import { ProjectsExplorer } from "@/components/public/projects/ProjectsExplorer";
import { mockPortfolioData } from "@/lib/mock-data";

export default function ProjectsPage() {
  return (
    <ProjectsExplorer
      projects={mockPortfolioData.projects}
      categories={mockPortfolioData.categories}
    />
  );
}
