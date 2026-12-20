import type { Division, Project } from "@/types/portfolio";

export const divisionLabels: Record<Division, string> = {
  web: "Web Development",
  erp_pos: "ERP / POS Systems",
};

/** Prefer a live demo, then a fallback gallery, then a walkthrough clip. */
export function getProjectAction(
  project: Project
): { label: string; url: string } | null {
  if (project.liveDemoUrl) return { label: "Live Demo", url: project.liveDemoUrl };
  if (project.media.galleryUrl) {
    return { label: "View Gallery", url: project.media.galleryUrl };
  }
  if (project.media.videoUrl) {
    return { label: "Watch Walkthrough", url: project.media.videoUrl };
  }
  return null;
}
