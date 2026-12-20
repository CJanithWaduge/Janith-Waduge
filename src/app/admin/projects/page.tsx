"use client";

import { ProjectFormDrawer } from "@/components/admin/ProjectFormDrawer";
import { useAdminData } from "@/components/admin/AdminDataProvider";
import { divisionLabels } from "@/components/public/project-utils";
import {
  Badge,
  Button,
  ConfirmDialog,
  Input,
  Panel,
  Select,
} from "@/components/ui";
import type { Division, Project } from "@/types/portfolio";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  FolderKanban,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useState } from "react";

type StatusFilter = "all" | "published" | "draft";

export default function AdminProjectsPage() {
  const { data, setData } = useAdminData();
  const [division, setDivision] = useState<Division>("web");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState<Project | null>(null);

  const categories = data.categories[division]
    .filter((item) => item.visible)
    .sort((a, b) => a.order - b.order)
    .map((item) => item.name);

  const visibleProjects = data.projects
    .filter((project) => project.division === division)
    .filter((project) => (category === "all" ? true : project.category === category))
    .filter((project) =>
      status === "all" ? true : status === "published" ? project.published : !project.published
    )
    .filter((project) => {
      const term = search.trim().toLowerCase();
      if (!term) return true;
      return [project.name, project.category, project.companyName]
        .join(" ")
        .toLowerCase()
        .includes(term);
    })
    .sort((a, b) => a.order - b.order);

  const move = (project: Project, direction: -1 | 1) => {
    const siblings = data.projects
      .filter((item) => item.division === division)
      .sort((a, b) => a.order - b.order);
    const index = siblings.findIndex((item) => item.id === project.id);
    const target = siblings[index + direction];
    if (!target) return;
    setData((current) => ({
      ...current,
      projects: current.projects.map((item) => {
        if (item.id === project.id) return { ...item, order: target.order };
        if (item.id === target.id) return { ...item, order: project.order };
        return item;
      }),
    }));
  };

  const handleSave = (project: Project) => {
    setData((current) => ({
      ...current,
      projects: current.projects.some((item) => item.id === project.id)
        ? current.projects.map((item) => (item.id === project.id ? project : item))
        : [...current.projects, project],
    }));
    setDrawerOpen(false);
    setEditing(null);
  };

  const openCreate = () => {
    setEditing(null);
    setDrawerOpen(true);
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold tracking-tight text-text">
          Projects workspace
        </h2>
        <p className="text-sm text-text-muted">
          Divisions stay strictly separated — each has its own categories and
          fields.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Project division"
        className="inline-flex w-fit rounded-full border border-border bg-surface p-1"
      >
        {(["web", "erp_pos"] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={division === value}
            onClick={() => {
              setDivision(value);
              setCategory("all");
            }}
            className={`rounded-full px-5 py-2 text-sm font-medium transition-colors duration-150 ${
              division === value
                ? "bg-primary text-on-primary"
                : "text-text-muted hover:text-text"
            }`}
          >
            {divisionLabels[value]}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-40 flex-1">
          <label
            htmlFor="admin-project-search"
            className="mb-1.5 block text-xs font-medium text-text-muted"
          >
            Search
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
              aria-hidden="true"
            />
            <Input
              id="admin-project-search"
              className="pl-9"
              placeholder="Name, category, client..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>
        <div className="min-w-40">
          <label
            htmlFor="admin-project-category"
            className="mb-1.5 block text-xs font-medium text-text-muted"
          >
            Category
          </label>
          <Select
            id="admin-project-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            options={[
              { value: "all", label: "All categories" },
              ...categories.map((name) => ({ value: name, label: name })),
            ]}
          />
        </div>
        <div className="min-w-36">
          <label
            htmlFor="admin-project-status"
            className="mb-1.5 block text-xs font-medium text-text-muted"
          >
            Status
          </label>
          <Select
            id="admin-project-status"
            value={status}
            onChange={(event) => setStatus(event.target.value as StatusFilter)}
            options={[
              { value: "all", label: "All" },
              { value: "published", label: "Published" },
              { value: "draft", label: "Draft" },
            ]}
          />
        </div>
        <Button variant="primary-pill" size="md" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Project
        </Button>
      </div>

      <Panel padding="none" className="divide-y divide-border">
        {visibleProjects.length === 0 ? (
          <p className="p-8 text-center text-sm text-text-muted">
            No projects match these filters.
          </p>
        ) : (
          visibleProjects.map((project) => (
            <div
              key={project.id}
              className="flex flex-col gap-4 p-4 md:grid md:grid-cols-[minmax(0,2fr)_1fr_auto_auto] md:items-center"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-16 shrink-0 items-center justify-center rounded-input border border-border bg-bg text-primary">
                  <FolderKanban className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-text">
                    {project.name}
                  </p>
                  <p className="font-mono text-xs text-text-muted">
                    {project.category}
                  </p>
                </div>
              </div>

              <p className="truncate text-sm text-text-muted">
                {division === "erp_pos"
                  ? project.companyName || "—"
                  : "—"}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                {project.featuredHomeSlot && (
                  <Badge variant="slot">
                    Slot {project.featuredHomeSlot}
                  </Badge>
                )}
                <Badge
                  variant={project.published ? "published" : "draft"}
                  dot
                >
                  {project.published ? "Published" : "Draft"}
                </Badge>
                <span className="font-mono text-xs text-text-muted">
                  #{project.order}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  ariaLabel={`Move ${project.name} up`}
                  onClick={() => move(project, -1)}
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  ariaLabel={`Move ${project.name} down`}
                  onClick={() => move(project, 1)}
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  ariaLabel={`Preview ${project.name}`}
                  href="/projects"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  ariaLabel={`Edit ${project.name}`}
                  onClick={() => {
                    setEditing(project);
                    setDrawerOpen(true);
                  }}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  ariaLabel={`Delete ${project.name}`}
                  onClick={() => setDeleting(project)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))
        )}
      </Panel>

      <ProjectFormDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setEditing(null);
        }}
        division={division}
        categories={categories}
        project={editing}
        projects={data.projects}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            setData((current) => ({
              ...current,
              projects: current.projects.filter(
                (item) => item.id !== deleting.id
              ),
            }));
          }
          setDeleting(null);
        }}
        title="Delete project?"
        description={`“${deleting?.name ?? ""}” will be removed from the workspace and the public site.`}
        confirmLabel="Delete project"
        destructive
      />
    </div>
  );
}
