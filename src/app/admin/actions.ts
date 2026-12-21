"use server";

import { getAdminBootstrap } from "@/lib/queries";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { removeImage, uploadImage, validateImageFile } from "@/lib/supabase/storage";
import {
  optionalHttpsUrlSchema,
  projectSchema,
  socialLinksSchema,
  type ProjectFormInput,
} from "@/lib/validators";
import type { Division, SocialLinks } from "@/types/portfolio";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export type ActionResult =
  | { ok: true; [key: string]: unknown }
  | { ok: false; error: string };

const CONFIG_ERROR =
  "Supabase is not configured. Add real NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY values to .env.local.";

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/contact");
  revalidatePath("/admin", "layout");
}

async function authContext() {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user ? { supabase, user } : null;
  } catch {
    return null;
  }
}

function unauthorized(): ActionResult {
  return {
    ok: false,
    error: isSupabaseConfigured()
      ? "You must be signed in to make changes."
      : CONFIG_ERROR,
  };
}

const settingsSchema = z.object({
  profileImageUrl: optionalHttpsUrlSchema.optional(),
  profileImageAlt: z.string().trim().max(300).optional(),
  completedProjectsMeter: z.number().int().min(0).optional(),
  meterAutoSync: z.boolean().optional(),
});

const categorySchema = z.object({
  division: z.enum(["web", "erp_pos"]),
  name: z.string().trim().min(1, "Category name is required."),
  visible: z.boolean().optional(),
});

// ---------------------------------------------------------------------------
// Bootstrap / authentication
// ---------------------------------------------------------------------------

export async function getAdminBootstrapAction() {
  return getAdminBootstrap();
}

export async function signInAction(email: string, password: string): Promise<ActionResult> {
  const parsed = z
    .object({
      email: z.string().trim().email("Enter a valid email address."),
      password: z.string().min(6, "Password must be at least 6 characters."),
    })
    .safeParse({ email, password });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }
  if (!isSupabaseConfigured()) return { ok: false, error: CONFIG_ERROR };

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error) return { ok: false, error: error.message };
    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Unable to reach Supabase. Check your credentials." };
  }
}

export async function signOutAction(): Promise<ActionResult> {
  const context = await authContext();
  if (!context) return unauthorized();
  await context.supabase.auth.signOut();
  revalidateAll();
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Global settings
// ---------------------------------------------------------------------------

export async function updateGlobalSettingsAction(
  input: z.infer<typeof settingsSchema>
): Promise<ActionResult> {
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }
  const context = await authContext();
  if (!context) return unauthorized();

  const { profileImageUrl, profileImageAlt, completedProjectsMeter, meterAutoSync } =
    parsed.data;
  const patch: Record<string, unknown> = {};
  if (profileImageUrl !== undefined) patch.profile_image_url = profileImageUrl;
  if (profileImageAlt !== undefined) patch.profile_image_alt = profileImageAlt;
  if (completedProjectsMeter !== undefined) {
    patch.completed_projects_meter = completedProjectsMeter;
  }
  if (meterAutoSync !== undefined) patch.meter_auto_sync = meterAutoSync;
  if (Object.keys(patch).length === 0) return { ok: true };

  try {
    const { data: existing } = await context.supabase
      .from("global_settings")
      .select("id")
      .eq("id", 1)
      .maybeSingle();
    const query = existing
      ? context.supabase.from("global_settings").update(patch).eq("id", 1)
      : context.supabase.from("global_settings").insert({ id: 1, ...patch });
    const { error } = await query;
    if (error) return { ok: false, error: error.message };
    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save settings." };
  }
}

export async function updateSocialLinksAction(
  links: SocialLinks
): Promise<ActionResult> {
  const parsed = socialLinksSchema.safeParse(links);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid URL." };
  }
  const context = await authContext();
  if (!context) return unauthorized();

  const { error } = await context.supabase
    .from("global_settings")
    .update({ social_links: parsed.data as SocialLinks })
    .eq("id", 1);
  if (error) return { ok: false, error: error.message };
  revalidateAll();
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Featured slots
// ---------------------------------------------------------------------------

const slotSchema = z.union([z.literal(1), z.literal(2), z.null()]);

export async function assignFeaturedSlotAction(
  projectId: string,
  slot: z.infer<typeof slotSchema>
): Promise<ActionResult> {
  const parsedSlot = slotSchema.safeParse(slot);
  if (!parsedSlot.success) return { ok: false, error: "Invalid featured slot." };
  if (!z.string().uuid().safeParse(projectId).success && projectId !== "") {
    return { ok: false, error: "Invalid project id." };
  }
  const context = await authContext();
  if (!context) return unauthorized();

  try {
    if (parsedSlot.data !== null) {
      const { data: project } = await context.supabase
        .from("projects")
        .select("published")
        .eq("id", projectId)
        .maybeSingle();
      if (!project?.published) {
        return { ok: false, error: "Only published projects can be featured." };
      }
      // Atomically free the target slot before assigning it (handles swaps).
      const { error: clearError } = await context.supabase
        .from("projects")
        .update({ featured_home_slot: null })
        .eq("featured_home_slot", parsedSlot.data)
        .neq("id", projectId);
      if (clearError) return { ok: false, error: clearError.message };
    }

    const { error } = await context.supabase
      .from("projects")
      .update({ featured_home_slot: parsedSlot.data })
      .eq("id", projectId);
    if (error) return { ok: false, error: error.message };
    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not update the featured slot." };
  }
}

export async function clearFeaturedSlotsAction(): Promise<ActionResult> {
  const context = await authContext();
  if (!context) return unauthorized();
  const { error } = await context.supabase
    .from("projects")
    .update({ featured_home_slot: null })
    .not("featured_home_slot", "is", null);
  if (error) return { ok: false, error: error.message };
  revalidateAll();
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

const projectInputSchema = projectSchema.extend({ categoryId: z.string().uuid() });

async function resolveCategory(
  supabase: Awaited<ReturnType<typeof createClient>>,
  categoryId: string,
  division: Division
): Promise<string | null> {
  const { data } = await supabase
    .from("categories")
    .select("division")
    .eq("id", categoryId)
    .maybeSingle();
  if (!data || data.division !== division) return null;
  return data.division;
}

function projectRow(input: ProjectFormInput, categoryId: string) {
  return {
    division: input.division,
    category_id: categoryId,
    name: input.name,
    company_name: input.companyName,
    ceo_names: input.ceoNames,
    description: input.description,
    images: input.media.images,
    video_url: input.media.videoUrl,
    gallery_url: input.media.galleryUrl,
    live_demo_url: input.liveDemoUrl,
    featured_home_slot: input.featuredHomeSlot,
    published: input.published,
    sort_order: input.order,
  };
}

export async function createProjectAction(
  input: ProjectFormInput & { categoryId: string }
): Promise<ActionResult> {
  const parsed = projectInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid project." };
  }
  const context = await authContext();
  if (!context) return unauthorized();
  if (!(await resolveCategory(context.supabase, parsed.data.categoryId, parsed.data.division))) {
    return { ok: false, error: "Category does not belong to this division." };
  }

  try {
    const { error } = await context.supabase
      .from("projects")
      .insert(projectRow(parsed.data, parsed.data.categoryId));
    if (error) return { ok: false, error: error.message };
    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not create the project." };
  }
}

export async function updateProjectAction(
  id: string,
  input: ProjectFormInput & { categoryId: string }
): Promise<ActionResult> {
  if (!z.string().uuid().safeParse(id).success) return { ok: false, error: "Invalid project id." };
  const parsed = projectInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid project." };
  }
  const context = await authContext();
  if (!context) return unauthorized();
  if (!(await resolveCategory(context.supabase, parsed.data.categoryId, parsed.data.division))) {
    return { ok: false, error: "Category does not belong to this division." };
  }

  const { error } = await context.supabase
    .from("projects")
    .update(projectRow(parsed.data, parsed.data.categoryId))
    .eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidateAll();
  return { ok: true };
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  if (!z.string().uuid().safeParse(id).success) return { ok: false, error: "Invalid project id." };
  const context = await authContext();
  if (!context) return unauthorized();
  const { error } = await context.supabase.from("projects").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidateAll();
  return { ok: true };
}

const reorderSchema = z.array(z.object({ id: z.string().uuid(), order: z.number().int().min(0) }));

export async function reorderProjectsAction(
  updates: z.infer<typeof reorderSchema>
): Promise<ActionResult> {
  const parsed = reorderSchema.safeParse(updates);
  if (!parsed.success) return { ok: false, error: "Invalid sort order." };
  const context = await authContext();
  if (!context) return unauthorized();

  for (const item of parsed.data) {
    const { error } = await context.supabase
      .from("projects")
      .update({ sort_order: item.order })
      .eq("id", item.id);
    if (error) return { ok: false, error: error.message };
  }
  revalidateAll();
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export async function createCategoryAction(
  input: z.infer<typeof categorySchema>
): Promise<ActionResult> {
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid category." };
  const context = await authContext();
  if (!context) return unauthorized();

  const { data: existing } = await context.supabase
    .from("categories")
    .select("sort_order")
    .eq("division", parsed.data.division)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { data, error } = await context.supabase
    .from("categories")
    .insert({
      division: parsed.data.division,
      name: parsed.data.name,
      sort_order: (existing?.sort_order ?? -1) + 1,
      is_visible: parsed.data.visible ?? true,
    })
    .select("id")
    .single();
  if (error) return { ok: false, error: error.message };
  revalidateAll();
  return { ok: true, id: data.id };
}

export async function updateCategoryAction(
  input: { id: string; name?: string; visible?: boolean }
): Promise<ActionResult> {
  const parsed = z
    .object({
      id: z.string().uuid(),
      name: z.string().trim().min(1).optional(),
      visible: z.boolean().optional(),
    })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid category." };
  const context = await authContext();
  if (!context) return unauthorized();

  const patch: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) patch.name = parsed.data.name;
  if (parsed.data.visible !== undefined) patch.is_visible = parsed.data.visible;
  if (Object.keys(patch).length === 0) return { ok: true };

  const { error } = await context.supabase
    .from("categories")
    .update(patch)
    .eq("id", parsed.data.id);
  if (error) return { ok: false, error: error.message };
  revalidateAll();
  return { ok: true };
}

export async function deleteCategoryAction(
  id: string,
  reassignToId?: string
): Promise<ActionResult> {
  if (!z.string().uuid().safeParse(id).success) return { ok: false, error: "Invalid category id." };
  const context = await authContext();
  if (!context) return unauthorized();

  try {
    if (reassignToId && z.string().uuid().safeParse(reassignToId).success) {
      const { error: reassignError } = await context.supabase
        .from("projects")
        .update({ category_id: reassignToId })
        .eq("category_id", id);
      if (reassignError) return { ok: false, error: reassignError.message };
    }
    const { error } = await context.supabase.from("categories").delete().eq("id", id);
    if (error) {
      if (error.code === "23503") {
        return {
          ok: false,
          error: "This category still has projects. Reassign them before deleting.",
        };
      }
      return { ok: false, error: error.message };
    }
    revalidateAll();
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not delete the category." };
  }
}

export async function reorderCategoriesAction(
  division: Division,
  ids: string[]
): Promise<ActionResult> {
  const parsedDivision = z.enum(["web", "erp_pos"]).safeParse(division);
  const parsedIds = z.array(z.string().uuid()).safeParse(ids);
  if (!parsedDivision.success || !parsedIds.success) {
    return { ok: false, error: "Invalid reorder request." };
  }
  const context = await authContext();
  if (!context) return unauthorized();

  for (let index = 0; index < parsedIds.data.length; index += 1) {
    const { error } = await context.supabase
      .from("categories")
      .update({ sort_order: index + 1 })
      .eq("id", parsedIds.data[index])
      .eq("division", parsedDivision.data);
    if (error) return { ok: false, error: error.message };
  }
  revalidateAll();
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Storage uploads
// ---------------------------------------------------------------------------

export async function uploadProfileImageAction(formData: FormData): Promise<ActionResult> {
  const context = await authContext();
  if (!context) return unauthorized();
  const file = formData.get("file");
  if (!(file instanceof File)) return { ok: false, error: "No image was selected." };
  const invalid = validateImageFile(file);
  if (invalid) return { ok: false, error: invalid };

  try {
    const url = await uploadImage(context.supabase, "profile", file, "public");
    const { error } = await context.supabase
      .from("global_settings")
      .update({ profile_image_url: url })
      .eq("id", 1);
    if (error) return { ok: false, error: error.message };
    revalidateAll();
    return { ok: true, url };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Upload failed." };
  }
}

export async function uploadProjectImagesAction(formData: FormData): Promise<ActionResult> {
  const context = await authContext();
  if (!context) return unauthorized();
  const files = formData
    .getAll("files")
    .filter((entry): entry is File => entry instanceof File)
    .slice(0, 8);
  if (files.length === 0) return { ok: false, error: "No images were selected." };

  try {
    const urls: string[] = [];
    for (const file of files) {
      urls.push(await uploadImage(context.supabase, "projects", file, "gallery"));
    }
    return { ok: true, urls };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Upload failed." };
  }
}

export async function removeProjectImageAction(url: string): Promise<ActionResult> {
  const context = await authContext();
  if (!context) return unauthorized();
  try {
    await removeImage(context.supabase, "projects", url);
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not remove the image." };
  }
}
