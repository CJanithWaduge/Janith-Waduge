import { FeaturedProjects } from "@/components/public/home/FeaturedProjects";
import { Hero } from "@/components/public/home/Hero";
import { mockPortfolioData } from "@/lib/mock-data";
import type { Project } from "@/types/portfolio";

export default function HomePage() {
  const { globalSettings, projects } = mockPortfolioData;
  const featured = ([1, 2] as const)
    .map((slot) =>
      projects.find(
        (project) => project.published && project.featuredHomeSlot === slot
      )
    )
    .filter((project): project is Project => Boolean(project));

  return (
    <>
      <Hero
        completedProjectsMeter={globalSettings.completedProjectsMeter}
        socialLinks={globalSettings.socialLinks}
        profileImageUrl={globalSettings.profileImageUrl}
        profileImageAlt={globalSettings.profileImageAlt}
      />
      <FeaturedProjects projects={featured} />
    </>
  );
}
