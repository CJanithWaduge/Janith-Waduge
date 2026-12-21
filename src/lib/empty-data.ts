import type { PortfolioData } from "@/types/portfolio";

/** Safe fallback used when Supabase is not configured or a query fails. */
export const emptyPortfolioData: PortfolioData = {
  globalSettings: {
    profileImageUrl: "",
    profileImageAlt: "Portrait profile photo",
    completedProjectsMeter: 0,
    meterAutoSync: false,
    socialLinks: { x: "", github: "", linkedin: "", extra: [] },
  },
  categories: { web: [], erp_pos: [] },
  projects: [],
};
