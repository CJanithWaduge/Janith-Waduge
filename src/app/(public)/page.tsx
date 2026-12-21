import { FeaturedProjects } from "@/components/public/home/FeaturedProjects";
import { Hero } from "@/components/public/home/Hero";
import {
  getCompletedProjectCount,
  getFeaturedProjects,
  getGlobalSettings,
} from "@/lib/queries";

export default async function HomePage() {
  const [globalSettings, featured, completedCount] = await Promise.all([
    getGlobalSettings(),
    getFeaturedProjects(),
    getCompletedProjectCount(),
  ]);

  return (
    <>
      <Hero
        completedProjectsMeter={completedCount}
        socialLinks={globalSettings.socialLinks}
        profileImageUrl={globalSettings.profileImageUrl}
        profileImageAlt={globalSettings.profileImageAlt}
      />
      <FeaturedProjects projects={featured} />
    </>
  );
}
