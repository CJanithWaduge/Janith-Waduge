import { emptyPortfolioData } from "@/lib/empty-data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type {
  CategoriesByDivision,
  CategoryItem,
  Division,
  ExtraSocialLink,
  GlobalSettings,
  Project,
  SocialLinks,
} from "@/types/portfolio";

type CategoryRow = {
  id: string;
  division: string;
  name: string;
  sort_order: number | null;
  is_visible: boolean | null;
};

type ProjectRow = {
  id: string;
  division: string;
  category_id: string;
  name: string;
  company_name: string | null;
  ceo_names: string[] | null;
  description: string;
  images: string[] | null;
  video_url: string | null;
  gallery_url: string | null;
  live_demo_url: string | null;
  featured_home_slot: number | null;
  published: boolean | null;
  sort_order: number | null;
  categories: { name: string; division: string } | { name: string; division: string }[] | null;
};

const PROJECT_SELECT =
  "*, categories:category_id (name, division)";

function asDivision(value: string): Division {
  return value === "erp_pos" ? "erp_pos" : "web";
}

function mapCategory(row: CategoryRow): CategoryItem {
  return {
    id: row.id,
    division: asDivision(row.division),
    name: row.name,
    order: row.sort_order ?? 0,
    visible: row.is_visible ?? true,
  };
}

function mapProject(row: ProjectRow): Project {
  const joined = Array.isArray(row.categories)
    ? row.categories[0]
    : row.categories;
  return {
    id: row.id,
    division: asDivision(row.division),
    categoryId: row.category_id,
    category: joined?.name ?? "",
    name: row.name,
    companyName: row.company_name ?? "",
    ceoNames: row.ceo_names ?? [],
    description: row.description,
    media: {
      images: row.images ?? [],
      videoUrl: row.video_url ?? "",
      galleryUrl: row.gallery_url ?? "",
    },
    liveDemoUrl: row.live_demo_url ?? "",
    featuredHomeSlot:
      row.featured_home_slot === 1 || row.featured_home_slot === 2
        ? row.featured_home_slot
        : null,
    published: row.published ?? false,
    order: row.sort_order ?? 0,
  };
}

function mapSocialLinks(value: unknown): SocialLinks {
  const raw = (value ?? {}) as Partial<SocialLinks>;
  const extra = Array.isArray(raw.extra) ? raw.extra : [];
  const safeExtra: ExtraSocialLink[] = extra
    .filter((item): item is ExtraSocialLink => Boolean(item && item.id))
    .map((item) => ({
      id: String(item.id),
      label: String(item.label ?? ""),
      url: String(item.url ?? ""),
      enabled: Boolean(item.enabled),
    }));
  return {
    x: String(raw.x ?? ""),
    github: String(raw.github ?? ""),
    linkedin: String(raw.linkedin ?? ""),
    extra: safeExtra,
  };
}

function mapGlobalSettings(row: {
  profile_image_url?: string | null;
  profile_image_alt?: string | null;
  completed_projects_meter?: number | null;
  meter_auto_sync?: boolean | null;
  social_links?: unknown;
} | null): GlobalSettings {
  return {
    profileImageUrl: row?.profile_image_url ?? "",
    profileImageAlt: row?.profile_image_alt ?? "Portrait profile photo",
    completedProjectsMeter: row?.completed_projects_meter ?? 0,
    meterAutoSync: row?.meter_auto_sync ?? false,
    socialLinks: mapSocialLinks(row?.social_links),
  };
}

async function getSupabase() {
  if (!isSupabaseConfigured()) return null;
  try {
    return await createClient();
  } catch {
    return null;
  }
}

export async function getGlobalSettings(): Promise<GlobalSettings> {
  const supabase = await getSupabase();
  if (!supabase) return emptyPortfolioData.globalSettings;

  try {
    const { data, error } = await supabase
      .from("global_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (error || !data) return emptyPortfolioData.globalSettings;
    return mapGlobalSettings(data);
  } catch {
    return emptyPortfolioData.globalSettings;
  }
}

async function getCategories(visibleOnly: boolean): Promise<CategoriesByDivision> {
  const result: CategoriesByDivision = { web: [], erp_pos: [] };
  const supabase = await getSupabase();
  if (!supabase) return result;

  try {
    let query = supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });
    if (visibleOnly) query = query.eq("is_visible", true);
    const { data, error } = await query;
    if (error || !data) return result;
    (data as CategoryRow[]).forEach((row) => {
      result[asDivision(row.division)].push(mapCategory(row));
    });
  } catch {
    // Keep the empty result.
  }
  return result;
}

export const getPublicCategories = () => getCategories(true);
export const getAllCategories = () => getCategories(false);

async function getProjects(publishedOnly: boolean): Promise<Project[]> {
  const supabase = await getSupabase();
  if (!supabase) return [];

  try {
    let query = supabase
      .from("projects")
      .select(PROJECT_SELECT)
      .order("sort_order", { ascending: true });
    if (publishedOnly) query = query.eq("published", true);
    const { data, error } = await query;
    if (error || !data) return [];
    return (data as unknown as ProjectRow[]).map(mapProject);
  } catch {
    return [];
  }
}

export const getPublicProjects = () => getProjects(true);
export const getAllProjects = () => getProjects(false);

export async function getFeaturedProjects(): Promise<Project[]> {
  const supabase = await getSupabase();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from("projects")
      .select(PROJECT_SELECT)
      .eq("published", true)
      .in("featured_home_slot", [1, 2])
      .order("featured_home_slot", { ascending: true });
    if (error || !data) return [];
    return (data as unknown as ProjectRow[]).map(mapProject);
  } catch {
    return [];
  }
}

export async function getCompletedProjectCount(): Promise<number> {
  const [settings, projects] = await Promise.all([
    getGlobalSettings(),
    getPublicProjects(),
  ]);
  return settings.meterAutoSync
    ? projects.length
    : settings.completedProjectsMeter;
}

/** Admin bootstrap: all data + current user (null when signed out). */
export async function getAdminBootstrap(): Promise<{
  globalSettings: GlobalSettings;
  categories: CategoriesByDivision;
  projects: Project[];
  user: { email: string } | null;
}> {
  const [globalSettings, categories, projects] = await Promise.all([
    getGlobalSettings(),
    getAllCategories(),
    getAllProjects(),
  ]);

  let user: { email: string } | null = null;
  const supabase = await getSupabase();
  if (supabase) {
    try {
      const { data } = await supabase.auth.getUser();
      if (data.user) user = { email: data.user.email ?? "" };
    } catch {
      user = null;
    }
  }

  return { globalSettings, categories, projects, user };
}
