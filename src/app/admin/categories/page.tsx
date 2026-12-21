"use client";

import {
  createCategoryAction,
  deleteCategoryAction,
  reorderCategoriesAction,
  updateCategoryAction,
  type ActionResult,
} from "@/app/admin/actions";
import { useAdminData } from "@/components/admin/AdminDataProvider";
import { divisionLabels } from "@/components/public/project-utils";
import {
  Badge,
  Button,
  Input,
  Modal,
  Panel,
  Select,
  ToggleSwitch,
} from "@/components/ui";
import type { Division } from "@/types/portfolio";
import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

export default function AdminCategoriesPage() {
  const { data, refresh, error: loadError } = useAdminData();
  const [division, setDivision] = useState<Division>("web");
  const [newName, setNewName] = useState("");
  const [renameDrafts, setRenameDrafts] = useState<Record<string, string>>({});
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [reassignTo, setReassignTo] = useState("");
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

  const categories = [...data.categories[division]].sort(
    (a, b) => a.order - b.order
  );
  const deleting = categories.find((item) => item.id === deletingId) ?? null;
  const linkedProjects = deleting
    ? data.projects.filter((project) => project.categoryId === deleting.id)
    : [];
  const reassignmentOptions = categories.filter(
    (item) => item.id !== deletingId
  );

  const addCategory = async () => {
    const name = newName.trim();
    if (!name) return;
    const ok = await run(() => createCategoryAction({ division, name }));
    if (ok) setNewName("");
  };

  const commitRename = (id: string, original: string) => {
    const draft = (renameDrafts[id] ?? original).trim();
    setRenameDrafts((current) => ({ ...current, [id]: draft }));
    if (!draft || draft === original) return;
    void run(() => updateCategoryAction({ id, name: draft }));
  };

  const toggleVisible = (id: string, visible: boolean) => {
    void run(() => updateCategoryAction({ id, visible }));
  };

  const move = (id: string, direction: -1 | 1) => {
    const index = categories.findIndex((item) => item.id === id);
    const target = categories[index + direction];
    if (!target) return;
    const reordered = [...categories];
    [reordered[index], reordered[index + direction]] = [
      reordered[index + direction],
      reordered[index],
    ];
    void run(() =>
      reorderCategoriesAction(
        division,
        reordered.map((item) => item.id)
      )
    );
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    const result = await deleteCategoryAction(
      deleting.id,
      reassignTo || undefined
    );
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError("");
    setDeletingId(null);
    setReassignTo("");
    await refresh();
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold tracking-tight text-text">
          Category manager
        </h2>
        <p className="text-sm text-text-muted">
          Categories power the public filter bar and stay separate per division.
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

      <div
        role="tablist"
        aria-label="Category division"
        className="inline-flex w-fit rounded-full border border-border bg-surface p-1"
      >
        {(["web", "erp_pos"] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={division === value}
            onClick={() => setDivision(value)}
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
        <div className="min-w-56 flex-1">
          <label
            htmlFor="new-category"
            className="mb-1.5 block text-xs font-medium text-text-muted"
          >
            New category
          </label>
          <Input
            id="new-category"
            placeholder="e.g. Corporate Websites"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && void addCategory()}
          />
        </div>
        <Button variant="primary-pill" onClick={() => void addCategory()}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Category
        </Button>
      </div>

      <Panel padding="none" className="divide-y divide-border">
        {categories.length === 0 ? (
          <p className="p-8 text-center text-sm text-text-muted">
            No categories in this division yet.
          </p>
        ) : (
          categories.map((item) => {
            const count = data.projects.filter(
              (project) => project.categoryId === item.id
            ).length;
            const displayName = renameDrafts[item.id] ?? item.name;
            return (
              <div
                key={item.id}
                className="flex flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between"
              >
                <div className="flex items-center gap-3">
                  <GripVertical
                    className="h-4 w-4 shrink-0 text-text-muted"
                    aria-hidden="true"
                  />
                  <Input
                    aria-label={`Rename ${item.name}`}
                    value={displayName}
                    className="md:w-64"
                    onChange={(event) =>
                      setRenameDrafts((current) => ({
                        ...current,
                        [item.id]: event.target.value,
                      }))
                    }
                    onBlur={() => commitRename(item.id, item.name)}
                  />
                  <Badge variant="mono-meter">{count} projects</Badge>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <ToggleSwitch
                    checked={item.visible}
                    label="Visible"
                    onChange={(checked) => toggleVisible(item.id, checked)}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    ariaLabel={`Move ${item.name} up`}
                    onClick={() => move(item.id, -1)}
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    ariaLabel={`Move ${item.name} down`}
                    onClick={() => move(item.id, 1)}
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    ariaLabel={`Delete ${item.name}`}
                    onClick={() => {
                      setDeletingId(item.id);
                      setReassignTo("");
                    }}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </Panel>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeletingId(null)}
        title="Delete category?"
        description={
          linkedProjects.length > 0
            ? `${linkedProjects.length} project(s) still use “${deleting?.name}”. Reassign them first.`
            : `“${deleting?.name}” has no linked projects and can be removed safely.`
        }
        footer={
          <>
            <Button
              variant="outline-pill"
              size="sm"
              onClick={() => setDeletingId(null)}
            >
              Cancel
            </Button>
            <Button variant="primary-pill" size="sm" onClick={() => void confirmDelete()}>
              Delete category
            </Button>
          </>
        }
      >
        {linkedProjects.length > 0 && reassignmentOptions.length > 0 && (
          <div className="flex flex-col gap-2">
            <label
              htmlFor="reassign-category"
              className="text-xs font-medium text-text-muted"
            >
              Reassign linked projects to
            </label>
            <Select
              id="reassign-category"
              value={reassignTo}
              onChange={(event) => setReassignTo(event.target.value)}
              placeholder="Leave uncategorised"
              options={reassignmentOptions.map((item) => ({
                value: item.id,
                label: item.name,
              }))}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
