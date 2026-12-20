import { z } from "zod";

/**
 * Accepts empty string (optional link) or a strictly valid https:// URL.
 */
export const optionalHttpsUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (val === "") return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "URL must start with https://" }
  );

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  contact: z
    .string()
    .trim()
    .min(5, "Please provide a valid email address or WhatsApp number."),
  projectType: z.enum([
    "Web Development",
    "ERP / POS System",
    "Admin Panel",
    "Other",
  ]),
  message: z
    .string()
    .trim()
    .min(10, "Please share a brief summary (at least 10 characters)."),
});

export const projectSchema = z.object({
  division: z.enum(["web", "erp_pos"]),
  category: z.string().trim().min(1, "Category is required."),
  name: z.string().trim().min(2, "Project name is required."),
  companyName: z.string().trim().optional().default(""),
  ceoNames: z.array(z.string().trim()).optional().default([]),
  description: z
    .string()
    .trim()
    .min(10, "Please enter a short business-focused description."),
  media: z.object({
    images: z.array(optionalHttpsUrlSchema).default([]),
    videoUrl: optionalHttpsUrlSchema.default(""),
    galleryUrl: optionalHttpsUrlSchema.default(""),
  }),
  liveDemoUrl: optionalHttpsUrlSchema.default(""),
  featuredHomeSlot: z.union([z.literal(1), z.literal(2), z.null()]).default(null),
  published: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
});

export const socialLinksSchema = z.object({
  x: optionalHttpsUrlSchema,
  github: optionalHttpsUrlSchema,
  linkedin: optionalHttpsUrlSchema,
  extra: z.array(
    z.object({
      id: z.string().min(1),
      label: z.string().trim().min(1, "Platform name is required."),
      url: optionalHttpsUrlSchema,
      enabled: z.boolean(),
    })
  ),
});

export type ContactInquiryInput = z.infer<typeof contactInquirySchema>;
export type ProjectFormInput = z.infer<typeof projectSchema>;
export type SocialLinksInput = z.infer<typeof socialLinksSchema>;
