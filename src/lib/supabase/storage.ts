import type { SupabaseClient } from "@supabase/supabase-js";

export type StorageBucket = "profile" | "projects";

const MAX_BYTES = 5 * 1024 * 1024;

export function validateImageFile(file: File): string | null {
  if (!file.type.startsWith("image/")) return "Only image files are allowed.";
  if (file.size > MAX_BYTES) return "Image must be smaller than 5 MB.";
  return null;
}

export async function uploadImage(
  supabase: SupabaseClient,
  bucket: StorageBucket,
  file: File,
  prefix: string
): Promise<string> {
  const invalid = validateImageFile(file);
  if (invalid) throw new Error(invalid);

  const extension = file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/gi, "") || "png";
  const path = `${prefix}/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

export async function removeImage(
  supabase: SupabaseClient,
  bucket: StorageBucket,
  url: string
): Promise<void> {
  const marker = `/storage/v1/object/public/${bucket}/`;
  const index = url.indexOf(marker);
  if (index === -1) return;
  const path = decodeURIComponent(url.slice(index + marker.length));
  await supabase.storage.from(bucket).remove([path]);
}
