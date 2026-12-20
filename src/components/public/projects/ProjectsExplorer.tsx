"use client";

import { ProjectGallery } from "@/components/public/ProjectGallery";
import { divisionLabels, getProjectAction } from "@/components/public/project-utils";
import { Badge, Button, EmptyState } from "@/components/ui";
import type { CategoriesByDivision, Division, Project } from "@/types/portfolio";
import { FolderOpen } from "lucide-react";
import { useState } from "react";

const PAGE_SIZE = 3;

export interface ProjectsExplorerProps {
  projects: Project[];
  categories: CategoriesByDivision;
}

export function ProjectsExplorer({
  projects,
  categories,
}: ProjectsExplorerProps) {
  const [division, setDivision] = useState<Division>("web");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);

  const divisionCategories = [...categories[division]]
    .filter((item) => item.visible)
    .sort((a, b) => a.order - b.order);

  const published = projects.filter(
    (project) => project.division === division && project.published
  );
  const filtered =
    category === "all"
      ? published
      : published.filter((project) => project.category === category);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleProjects = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const selectDivision = (value: Division) => {
    setDivision(value);
    setCategory("all");
    setPage(1);
  };

  const selectCategory = (value: string) => {
    setCategory(value);
    setPage(1);
  };

  return (
    <section className="site-container flex flex-col gap-10 py-16 lg:py-24">
      <div className="flex max-w-3xl flex-col gap-4">
        <Badge variant="category-tag">Selected client work</Badge>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight text-text sm:text-5xl">
          Projects built for real businesses.
        </h1>
        <p className="text-base leading-relaxed text-text-muted">
          Explore our websites and custom business systems. Choose a division
          below to browse by industry and see how each solution looks and works.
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
            onClick={() => selectDivision(value)}
            className={`rounded-full px-5 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              division === value
                ? "bg-primary text-on-primary"
                : "text-text-muted hover:text-text"
            }`}
          >
            {divisionLabels[value]}
          </button>
        ))}
      </div>

      <div
        role="tablist"
        aria-label={`${divisionLabels[division]} categories`}
        className="flex gap-2 overflow-x-auto pb-2"
      >
        {["all", ...divisionCategories.map((item) => item.name)].map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={category === name}
            onClick={() => selectCategory(name)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              category === name
                ? "border-primary bg-primary-tint text-primary"
                : "border-border bg-surface text-text-muted hover:text-text"
            }`}
          >
            {name === "all" ? "All" : name}
          </button>
        ))}
      </div>

      <div className="flex flex-col">
        {visibleProjects.length === 0 ? (
          <EmptyState
            icon={<FolderOpen className="h-5 w-5" aria-hidden="true" />}
            title="No published projects here yet"
            description="Try another category, or view all projects in this division."
            action={
              <Button
                variant="outline-pill"
                size="sm"
                onClick={() => selectCategory("all")}
              >
                Show all projects
              </Button>
            }
          />
        ) : (
          visibleProjects.map((project) => {
            const action = getProjectAction(project);
            return (
              <article
                key={project.id}
                className="flex flex-col gap-6 border-b border-border py-10 last:border-b-0 md:grid md:grid-cols-2 md:gap-10"
              >
                <ProjectGallery project={project} />
                <div className="flex flex-col justify-center items-start gap-4">
                  <Badge variant="category-tag">{project.category}</Badge>
                  <h2 className="text-2xl font-semibold text-text">
                    {project.name}
                  </h2>
                  {project.division === "erp_pos" &&
                    (project.companyName || project.ceoNames.length > 0) && (
                      <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                        {project.companyName && (
                          <p>
                            <span className="text-text-muted">Client: </span>
                            <span className="text-text">{project.companyName}</span>
                          </p>
                        )}
                        {project.ceoNames.length > 0 && (
                          <p>
                            <span className="text-text-muted">
                              Stakeholders:{" "}
                            </span>
                            <span className="text-text">
                              {project.ceoNames.join(", ")}
                            </span>
                          </p>
                        )}
                      </div>
                    )}
                  <p className="max-w-xl leading-relaxed text-text-muted">
                    {project.description}
                  </p>
                  {action && (
                    <Button
                      href={action.url}
                      variant="primary-pill"
                      size="sm"
                      showArrow
                    >
                      {action.label}
                    </Button>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>

      {filtered.length > PAGE_SIZE && (
        <nav
          aria-label="Project pagination"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          <Button
            variant="outline-pill"
            size="sm"
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
          >
            Previous
          </Button>
          {Array.from({ length: pageCount }, (_, index) => index + 1).map(
            (number) => (
              <button
                key={number}
                type="button"
                aria-label={`Page ${number}`}
                aria-current={number === currentPage ? "page" : undefined}
                onClick={() => setPage(number)}
                className={`h-9 w-9 rounded-full font-mono text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  number === currentPage
                    ? "bg-primary text-on-primary"
                    : "border border-border bg-surface text-text-muted hover:text-primary"
                }`}
              >
                {number}
              </button>
            )
          )}
          <Button
            variant="outline-pill"
            size="sm"
            disabled={currentPage === pageCount}
            onClick={() => setPage(currentPage + 1)}
          >
            Next
          </Button>
        </nav>
      )}
    </section>
  );
}
