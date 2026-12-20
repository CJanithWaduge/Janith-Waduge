"use client";

import { useAdminData } from "@/components/admin/AdminDataProvider";
import { Badge, Button, Panel } from "@/components/ui";
import { divisionLabels } from "@/components/public/project-utils";

export default function AdminOverviewPage() {
  const { data } = useAdminData();
  const published = data.projects.filter((project) => project.published);
  const drafts = data.projects.length - published.length;
  const webPublished = published.filter((project) => project.division === "web").length;
  const erpPublished = published.filter(
    (project) => project.division === "erp_pos"
  ).length;
  const filledSlots = [1, 2].filter((slot) =>
    data.projects.some(
      (project) => project.published && project.featuredHomeSlot === slot
    )
  ).length;
  const { completedProjectsMeter, meterAutoSync } = data.globalSettings;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold tracking-tight text-text">
          Workspace overview
        </h2>
        <p className="text-sm text-text-muted">
          A quick read on what is currently live across the public site.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Panel padding="lg" className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
              Completed projects
            </p>
            <Badge variant="slot">
              {meterAutoSync ? "Auto-sync" : "Manual"}
            </Badge>
          </div>
          <p className="font-mono text-4xl font-semibold text-primary tabular-nums">
            {(meterAutoSync ? published.length : completedProjectsMeter)}+
          </p>
          <p className="text-xs text-text-muted">
            Displayed on the Home hero.
          </p>
        </Panel>

        <Panel padding="lg" className="flex flex-col gap-4">
          <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
            Published vs. draft
          </p>
          <div className="flex items-end gap-6">
            <div>
              <p className="font-mono text-3xl font-semibold text-text tabular-nums">
                {published.length}
              </p>
              <p className="text-xs text-text-muted">Published</p>
            </div>
            <div>
              <p className="font-mono text-3xl font-semibold text-text-muted tabular-nums">
                {drafts}
              </p>
              <p className="text-xs text-text-muted">Draft</p>
            </div>
          </div>
          <p className="text-xs text-text-muted">
            {divisionLabels.web}: {webPublished} · {divisionLabels.erp_pos}:{" "}
            {erpPublished}
          </p>
        </Panel>

        <Panel padding="lg" className="flex flex-col gap-4">
          <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
            Home featured slots
          </p>
          <p className="font-mono text-4xl font-semibold text-text tabular-nums">
            {filledSlots} / 2
          </p>
          {filledSlots === 2 ? (
            <Badge variant="published" dot>
              Both slots filled
            </Badge>
          ) : (
            <Badge variant="warning" dot>
              Slots still open
            </Badge>
          )}
        </Panel>
      </div>

      <div className="flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
          Quick actions
        </p>
        <div className="flex flex-wrap gap-3">
          <Button href="/admin/home" variant="outline-pill" size="sm">
            Edit Home Profile
          </Button>
          <Button href="/admin/projects" variant="primary-pill" size="sm">
            Add Web Project
          </Button>
          <Button href="/admin/projects" variant="outline-pill" size="sm">
            Add ERP/POS Project
          </Button>
          <Button href="/admin/socials" variant="outline-pill" size="sm">
            Update Socials
          </Button>
        </div>
      </div>
    </div>
  );
}
