export type Division = "web" | "erp_pos";

export type FeaturedHomeSlot = 1 | 2 | null;

export interface ExtraSocialLink {
  id: string;
  label: string;
  url: string;
  enabled: boolean;
}

export interface SocialLinks {
  x: string;
  github: string;
  linkedin: string;
  extra: ExtraSocialLink[];
}

export interface GlobalSettings {
  profileImageUrl: string;
  profileImageAlt: string;
  completedProjectsMeter: number;
  meterAutoSync: boolean;
  socialLinks: SocialLinks;
}

export interface CategoryItem {
  id: string;
  division: Division;
  name: string;
  order: number;
  visible: boolean;
}

export interface CategoriesByDivision {
  web: CategoryItem[];
  erp_pos: CategoryItem[];
}

export interface ProjectMedia {
  images: string[];
  videoUrl: string;
  galleryUrl: string;
}

export interface Project {
  id: string;
  division: Division;
  /** Database foreign key to categories.id (used by admin mutations). */
  categoryId: string;
  category: string;
  name: string;
  companyName: string;
  ceoNames: string[];
  description: string;
  media: ProjectMedia;
  liveDemoUrl: string;
  featuredHomeSlot: FeaturedHomeSlot;
  published: boolean;
  order: number;
}

export interface PortfolioData {
  globalSettings: GlobalSettings;
  categories: CategoriesByDivision;
  projects: Project[];
}
