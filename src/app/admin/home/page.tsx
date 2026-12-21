"use client";

import {
  assignFeaturedSlotAction,
  clearFeaturedSlotsAction,
  updateGlobalSettingsAction,
  updateProjectAction,
  uploadProfileImageAction,
  type ActionResult,
} from "@/app/admin/actions";
import { useAdminData } from "@/components/admin/AdminDataProvider";
import {
  Badge,
  Button,
  FileDropzone,
  FormField,
  Input,
  Panel,
  Select,
  ToggleSwitch,
} from "@/components/ui";
import { optionalHttpsUrlSchema } from "@/lib/validators";
import type { Project } from "@/types/portfolio";
import { UserRound } from "lucide-react";
import { useState } from "react";

export default function AdminHomeControlsPage() {
  const { data, refresh, error: loadError } = useAdminData();
  const { globalSettings } = data;
  const [altDraft, setAltDraft] = useState(globalSettings.profileImageAlt);
  const [altSaved, setAltSaved] = useState(false);
  const [actionErrors, setActionErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");

  const message = error || loadError;

  const run = async (action: () => Promise<ActionResult>) => {
    const result = await action();
    if (!result.ok) {
      setError(result.error);
      return false;
    }
    setError("");
    await refresh();
    return true;
  };

  const updateSettings = (patch: Parameters<typeof updateGlobalSettingsAction>[0]) =>
    run(() => updateGlobalSettingsAction(patch));

  const patchProject = (project: Project, patch: Partial<Project>) => {
    const next = { ...project, ...patch };
    return run(() =>
      updateProjectAction(next.id, {
        division: next.division,
        category: next.category,
        categoryId: next.categoryId,
        name: next.name,
        companyName: next.companyName,
        ceoNames: next.ceoNames,
        description: next.description,
        media: next.media,
        liveDemoUrl: next.liveDemoUrl,
        featuredHomeSlot: next.featuredHomeSlot,
        published: next.published,
        order: next.order,
      })
    );
  };

  const publishedProjects = data.projects.filter((project) => project.published);
  const featuredCount = data.projects.filter(
    (project) => project.featuredHomeSlot !== null
  ).length;
  const publishedCount = publishedProjects.length;

  const assignSlot = (slot: 1 | 2, id: string) => {
    if (!id) {
      const current = data.projects.find((item) => item.featuredHomeSlot === slot);
      if (current) void run(() => assignFeaturedSlotAction(current.id, null));
      return;
    }
    void run(() => assignFeaturedSlotAction(id, slot));
  };

  const setActionLink = (project: Project, value: string) => {
    const result = optionalHttpsUrlSchema.safeParse(value);
    if (!result.success) {
      setActionErrors((current) => ({
        ...current,
        [project.id]: "URL must start with https://",
      }));
      return;
    }
    setActionErrors((current) => ({ ...current, [project.id]: "" }));
    void patchProject(project, {
      liveDemoUrl: value,
      media: { ...project.media, galleryUrl: "", videoUrl: "" },
    });
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold tracking-tight text-text">
          Home page controls
        </h2>
        <p className="text-sm text-text-muted">
          Changes here drive the public hero and featured work slots.
        </p>
      </div>

      {message && (
        <p
          role="alert"
          className="rounded-card border border-danger-text/30 bg-danger-bg p-3 text-sm text-danger-text"
        >
          {message}
        </p>
      )}

      <Panel padding="lg" className="grid gap-8 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
            Live profile preview
          </p>
          <div className="relative mx-auto aspect-[4/5] w-full max-w-xs">
            <div
              className="absolute -inset-2 rounded-[46%] border border-border"
              aria-hidden="true"
            />
            <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[46%] border border-border bg-surface">
              {globalSettings.profileImageUrl ? (
                <div
                  role="img"
                  aria-label={globalSettings.profileImageAlt}
                  className="h-full w-full bg-cover bg-center"
                  style={{
                    backgroundImage: `url("${globalSettings.profileImageUrl}")`,
                  }}
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-primary-tint text-primary">
                  <UserRound className="h-16 w-16" aria-hidden="true" />
                  <span className="font-mono text-xs uppercase tracking-wider">
                    Profile photo
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-5">
          <FileDropzone
            label="Upload profile image"
            description="Portrait crops work best at a 4:5 ratio (max 5 MB)."
            onFiles={(files) => {
              const formData = new FormData();
              formData.append("file", files[0]);
              void run(() => uploadProfileImageAction(formData));
            }}
          />
          <FormField
            id="profile-alt"
            label="Alt text / framing notes"
            helperText="Describe the photo for accessibility."
          >
            <Input
              id="profile-alt"
              value={altDraft}
              placeholder="Portrait profile photo"
              onChange={(event) => {
                setAltDraft(event.target.value);
                setAltSaved(false);
              }}
            />
          </FormField>
          <Button
            variant="outline-pill"
            size="sm"
            onClick={() => {
              void updateSettings({ profileImageAlt: altDraft }).then((ok) => {
                if (ok) setAltSaved(true);
              });
            }}
          >
            Save image details
          </Button>
          {altSaved && (
            <p role="status" className="text-xs text-success-text">
              Image details saved.
            </p>
          )}
        </div>
      </Panel>

      {featuredCount > 2 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-warning-text/30 bg-warning-bg p-4">
          <div className="flex items-center gap-3">
            <Badge variant="warning" dot>
              Slot guard
            </Badge>
            <p className="text-sm text-warning-text">
              {featuredCount} projects are assigned to featured slots. Only 2
              can appear on Home.
            </p>
          </div>
          <Button
            variant="outline-pill"
            size="sm"
            onClick={() => void run(() => clearFeaturedSlotsAction())}
          >
            Clear extra slots
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-semibold text-text">Featured projects</h3>
          <p className="text-sm text-text-muted">
            Swap the two slots, edit the short copy, and set the action link.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {([1, 2] as const).map((slot) => {
            const project = data.projects.find(
              (item) => item.featuredHomeSlot === slot
            );
            const actionLink =
              project?.liveDemoUrl ||
              project?.media.galleryUrl ||
              project?.media.videoUrl ||
              "";
            return (
              <Panel key={slot} padding="lg" className="flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <Badge variant="slot">Slot {String(slot).padStart(2, "0")}</Badge>
                  {project && (
                    <Badge variant={project.published ? "published" : "draft"} dot>
                      {project.published ? "Published" : "Draft"}
                    </Badge>
                  )}
                </div>
                <FormField id={`slot-${slot}-project`} label="Project">
                  <Select
                    id={`slot-${slot}-project`}
                    value={project?.id ?? ""}
                    onChange={(event) => assignSlot(slot, event.target.value)}
                    options={[
                      { value: "", label: "No project" },
                      ...publishedProjects.map((item) => ({
                        value: item.id,
                        label: item.name,
                      })),
                    ]}
                  />
                </FormField>
                <div className="flex gap-2">
                  {[0, 1, 2].map((index) => (
                    <div
                      key={index}
                      className="flex h-16 flex-1 items-center justify-center rounded-input border border-border bg-bg font-mono text-[10px] uppercase tracking-wider text-text-muted"
                    >
                      Shot {index + 1}
                    </div>
                  ))}
                </div>
                <FormField id={`slot-${slot}-description`} label="Short description">
                  <Input
                    id={`slot-${slot}-description`}
                    value={project?.description ?? ""}
                    disabled={!project}
                    placeholder="Concise, business-focused summary"
                    onChange={(event) =>
                      project &&
                      void patchProject(project, { description: event.target.value })
                    }
                  />
                </FormField>
                <FormField
                  id={`slot-${slot}-link`}
                  label="Action link (https://)"
                  error={project ? actionErrors[project.id] : undefined}
                  helperText="Becomes Live Demo, Gallery, or Walkthrough."
                >
                  <Input
                    id={`slot-${slot}-link`}
                    value={actionLink}
                    disabled={!project}
                    placeholder="https://..."
                    hasError={Boolean(project && actionErrors[project.id])}
                    onChange={(event) =>
                      project && setActionLink(project, event.target.value)
                    }
                  />
                </FormField>
              </Panel>
            );
          })}
        </div>
      </div>

      <Panel padding="lg" className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-semibold text-text">
            Completed project meter
          </h3>
          <p className="text-sm text-text-muted">
            Show a manual number or keep it synced with published projects.
          </p>
        </div>
        <ToggleSwitch
          checked={globalSettings.meterAutoSync}
          label="Auto-sync with published count"
          onChange={(checked) => void updateSettings({ meterAutoSync: checked })}
        />
        {globalSettings.meterAutoSync ? (
          <p className="font-mono text-3xl font-semibold text-primary tabular-nums">
            {publishedCount}
          </p>
        ) : (
          <FormField id="meter-value" label="Manual count" className="max-w-xs">
            <Input
              id="meter-value"
              type="number"
              min={0}
              value={globalSettings.completedProjectsMeter}
              onChange={(event) =>
                void updateSettings({
                  completedProjectsMeter: Number(event.target.value) || 0,
                })
              }
            />
          </FormField>
        )}
      </Panel>
    </div>
  );
}
