"use client";

import { uploadProjectImagesAction } from "@/app/admin/actions";
import {
  Button,
  FileDropzone,
  FormField,
  Input,
  Select,
  SlideOverDrawer,
  Textarea,
  ToggleSwitch,
} from "@/components/ui";
import {
  projectSchema,
  type ProjectFormInput,
} from "@/lib/validators";
import type { CategoryItem, Division, Project } from "@/types/portfolio";
import { useEffect, useState } from "react";

export interface ProjectFormDrawerProps {
  open: boolean;
  onClose: () => void;
  division: Division;
  categories: CategoryItem[];
  project?: Project | null;
  projects: Project[];
  onSave: (input: ProjectFormInput & { categoryId: string }) => void | Promise<void>;
}

interface FormState {
  name: string;
  category: string;
  companyName: string;
  ceoText: string;
  description: string;
  videoUrl: string;
  galleryUrl: string;
  liveDemoUrl: string;
  featuredSlot: "" | 1 | 2;
  order: number;
  published: boolean;
}

const emptyForm: FormState = {
  name: "",
  category: "",
  companyName: "",
  ceoText: "",
  description: "",
  videoUrl: "",
  galleryUrl: "",
  liveDemoUrl: "",
  featuredSlot: "",
  order: 0,
  published: false,
};

export function ProjectFormDrawer({
  open,
  onClose,
  division,
  categories,
  project,
  projects,
  onSave,
}: ProjectFormDrawerProps) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setUploadedUrls([]);
    setForm(
      project
        ? {
            name: project.name,
            category: project.category,
            companyName: project.companyName,
            ceoText: project.ceoNames.join(", "),
            description: project.description,
            videoUrl: project.media.videoUrl,
            galleryUrl: project.media.galleryUrl,
            liveDemoUrl: project.liveDemoUrl,
            featuredSlot: project.featuredHomeSlot ?? "",
            order: project.order,
            published: project.published,
          }
        : {
            ...emptyForm,
            category: categories[0]?.name ?? "",
            order: projects.length + 1,
          }
    );
  }, [open, project, categories, projects.length]);

  const update = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const occupied =
    form.featuredSlot !== "" &&
    projects.find(
      (item) =>
        item.id !== project?.id && item.featuredHomeSlot === form.featuredSlot
    );

  const uploadFiles = async (files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    setUploading(true);
    const result = await uploadProjectImagesAction(formData);
    setUploading(false);
    if (result.ok && Array.isArray(result.urls)) {
      setUploadedUrls(result.urls as string[]);
      setErrors((current) => ({ ...current, images: "" }));
    } else {
      setErrors((current) => ({ ...current, images: String(result.error) }));
    }
  };

  const submit = async (publish: boolean) => {
    const category = categories.find((item) => item.name === form.category);
    if (!category) {
      setErrors({ category: "Choose a category from this division." });
      return;
    }

    const result = projectSchema.safeParse({
      division,
      category: form.category,
      name: form.name,
      companyName: form.companyName,
      ceoNames: form.ceoText
        .split(",")
        .map((name) => name.trim())
        .filter(Boolean),
      description: form.description,
      media: {
        images: [...(project?.media.images ?? []), ...uploadedUrls],
        videoUrl: form.videoUrl,
        galleryUrl: form.galleryUrl,
      },
      liveDemoUrl: form.liveDemoUrl,
      featuredHomeSlot: form.featuredSlot === "" ? null : form.featuredSlot,
      published: publish,
      order: form.order,
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const first = String(issue.path[0]);
        const field = first === "media" ? String(issue.path[1]) : first;
        if (!fieldErrors[field]) fieldErrors[field] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setSaving(true);
    await onSave({ ...result.data, categoryId: category.id });
    setSaving(false);
  };

  const imageCount = (project?.media.images.length ?? 0) + uploadedUrls.length;

  return (
    <SlideOverDrawer
      open={open}
      onClose={onClose}
      title={project ? "Edit project" : "New project"}
      description={`${division === "web" ? "Web Development" : "ERP / POS Systems"} project details`}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            variant="outline-pill"
            size="sm"
            disabled={saving || uploading}
            onClick={() => void submit(false)}
          >
            Save as Draft
          </Button>
          <Button
            variant="primary-pill"
            size="sm"
            disabled={saving || uploading}
            onClick={() => void submit(true)}
          >
            Save &amp; Publish
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-8">
        <section className="flex flex-col gap-5">
          <h3 className="border-b border-border pb-2 font-mono text-xs uppercase tracking-wider text-text-muted">
            Basic info
          </h3>
          <FormField id="project-name" label="Project name" required error={errors.name}>
            <Input
              id="project-name"
              value={form.name}
              placeholder="e.g. Boutique Hotel Website"
              hasError={Boolean(errors.name)}
              onChange={(event) => update("name", event.target.value)}
            />
          </FormField>
          <FormField id="project-category" label="Category" required error={errors.category}>
            <Select
              id="project-category"
              value={form.category}
              hasError={Boolean(errors.category)}
              onChange={(event) => update("category", event.target.value)}
              options={categories.map((item) => ({
                value: item.name,
                label: item.name,
              }))}
            />
          </FormField>
          {division === "erp_pos" && (
            <>
              <FormField id="project-company" label="Company / client name">
                <Input
                  id="project-company"
                  value={form.companyName}
                  placeholder="Client business name"
                  onChange={(event) => update("companyName", event.target.value)}
                />
              </FormField>
              <FormField
                id="project-ceos"
                label="CEO / stakeholder names"
                helperText="Separate multiple names with commas."
              >
                <Input
                  id="project-ceos"
                  value={form.ceoText}
                  placeholder="Name one, Name two"
                  onChange={(event) => update("ceoText", event.target.value)}
                />
              </FormField>
            </>
          )}
          <FormField
            id="project-description"
            label="Description"
            required
            error={errors.description}
            helperText="Keep it short and business-focused."
          >
            <Textarea
              id="project-description"
              rows={4}
              value={form.description}
              hasError={Boolean(errors.description)}
              onChange={(event) => update("description", event.target.value)}
            />
          </FormField>
        </section>

        <section className="flex flex-col gap-5">
          <h3 className="border-b border-border pb-2 font-mono text-xs uppercase tracking-wider text-text-muted">
            Media &amp; proof of work
          </h3>
          <FileDropzone
            label={uploading ? "Uploading..." : "Upload screenshots"}
            description={`Max 5 MB per image. ${imageCount} image(s) currently attached.`}
            multiple
            onFiles={(files) => void uploadFiles(files)}
          />
          {errors.images && (
            <p className="text-xs text-danger-text">{errors.images}</p>
          )}
          {imageCount > 0 && (
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: imageCount }, (_, index) => (
                <span
                  key={index}
                  className="rounded-full bg-primary-tint px-3 py-1 font-mono text-[10px] text-primary"
                >
                  Image {index + 1}
                </span>
              ))}
            </div>
          )}
          <FormField id="project-video" label="Video clip link" error={errors.videoUrl}>
            <Input
              id="project-video"
              value={form.videoUrl}
              placeholder="https://..."
              hasError={Boolean(errors.videoUrl)}
              onChange={(event) => update("videoUrl", event.target.value)}
            />
          </FormField>
          <FormField id="project-gallery" label="Fallback gallery link" error={errors.galleryUrl}>
            <Input
              id="project-gallery"
              value={form.galleryUrl}
              placeholder="https://..."
              hasError={Boolean(errors.galleryUrl)}
              onChange={(event) => update("galleryUrl", event.target.value)}
            />
          </FormField>
          <FormField id="project-demo" label="Live demo URL" error={errors.liveDemoUrl}>
            <Input
              id="project-demo"
              value={form.liveDemoUrl}
              placeholder="https://..."
              hasError={Boolean(errors.liveDemoUrl)}
              onChange={(event) => update("liveDemoUrl", event.target.value)}
            />
          </FormField>
        </section>

        <section className="flex flex-col gap-5">
          <h3 className="border-b border-border pb-2 font-mono text-xs uppercase tracking-wider text-text-muted">
            Publishing &amp; placement
          </h3>
          <ToggleSwitch
            checked={form.published}
            label="Published (visible on the public site)"
            onChange={(checked) => update("published", checked)}
          />
          <FormField id="project-slot" label="Featured home slot">
            <Select
              id="project-slot"
              value={String(form.featuredSlot)}
              onChange={(event) =>
                update(
                  "featuredSlot",
                  event.target.value === ""
                    ? ""
                    : (Number(event.target.value) as 1 | 2)
                )
              }
              options={[
                { value: "", label: "None" },
                { value: "1", label: "Slot 1" },
                { value: "2", label: "Slot 2" },
              ]}
            />
          </FormField>
          {occupied && (
            <p className="rounded-card border border-warning-text/30 bg-warning-bg p-3 text-xs text-warning-text">
              {occupied.name} currently holds this slot. Saving here will move it.
            </p>
          )}
          <FormField id="project-order" label="Sort order">
            <Input
              id="project-order"
              type="number"
              min={0}
              value={form.order}
              onChange={(event) => update("order", Number(event.target.value) || 0)}
            />
          </FormField>
        </section>
      </div>
    </SlideOverDrawer>
  );
}
