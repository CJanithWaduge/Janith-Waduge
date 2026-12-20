"use client";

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
  const { data, setData } = useAdminData();
  const [division, setDivision] = useState<Division>("web");
  const [newName, setNewName] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [reassignTo, setReassignTo] = useState("");

  const categories = [...data.categories[division]].sort(
    (a, b) => a.order - b.order
  );
  const deleting = categories.find((item) => item.id === deletingId) ?? null;
  const linkedProjects = deleting
    ? data.projects.filter((project) => project.category === deleting.name)
    : [];
  const reassignmentOptions = categories.filter(
    (item) => item.id !== deletingId
  );

  const updateCategories = (
    updater: (items: typeof data.categories) => typeof data.categories
  ) => {
    setData((current) => ({
      ...current,
      categories: updater(current.categories),
    }));
  };

  const updateDivisionCategories = (
    updater: (items: (typeof data.categories)["web"]) => (typeof data.categories)["web"]
  ) => {
    updateCategories((current) => ({
      ...current,
      [division]: updater(current[division]),
    }));
  };

  const addCategory = () => {
    const name = newName.trim();
    if (!name) return;
    updateDivisionCategories((items) => [
      ...items,
      {
        id: `${division}-${crypto.randomUUID()}`,
        division,
        name,
        order: items.length + 1,
        visible: true,
      },
    ]);
    setNewName("");
  };

  const rename = (id: string, name: string) => {
    updateDivisionCategories((items) =>
      items.map((item) => (item.id === id ? { ...item, name } : item))
    );
  };

  const toggleVisible = (id: string, visible: boolean) => {
    updateDivisionCategories((items) =>
      items.map((item) => (item.id === id ? { ...item, visible } : item))
    );
  };

  const move = (id: string, direction: -1 | 1) => {
    const index = categories.findIndex((item) => item.id === id);
    const target = categories[index + direction];
    if (!target) return;
    updateDivisionCategories((items) =>
      items.map((item) => {
        if (item.id === id) return { ...item, order: target.order };
        if (item.id === target.id) {
          const current = categories.find((entry) => entry.id === id);
          return { ...item, order: current?.order ?? item.order };
        }
        return item;
      })
    );
  };

  const confirmDelete = () => {
    if (!deleting) return;
    const targetName = reassignmentOptions.find(
      (item) => item.id === reassignTo
    )?.name;
    setData((current) => ({
      ...current,
      categories: {
        ...current.categories,
        [division]: current.categories[division]
          .filter((item) => item.id !== deleting.id)
          .map((item, index) => ({ ...item, order: index + 1 })),
      },
      projects: current.projects.map((project) =>
        project.category === deleting.name && targetName
          ? { ...project, category: targetName }
          : project
      ),
    }));
    setDeletingId(null);
    setReassignTo("");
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
            onKeyDown={(event) => event.key === "Enter" && addCategory()}
          />
        </div>
        <Button variant="primary-pill" onClick={addCategory}>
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
              (project) => project.category === item.name
            ).length;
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
                    value={item.name}
                    className="md:w-64"
                    onChange={(event) => rename(item.id, event.target.value)}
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
            <Button variant="primary-pill" size="sm" onClick={confirmDelete}>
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
