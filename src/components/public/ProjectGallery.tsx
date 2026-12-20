"use client";

import { ChevronLeft, ChevronRight, LayoutDashboard, Monitor } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import type { Project } from "@/types/portfolio";

export interface ProjectGalleryProps {
  project: Project;
  className?: string;
}

function MediaPlaceholder({ project }: { project: Project }) {
  const isErp = project.division === "erp_pos";
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-primary-tint p-6">
      <div className="w-full max-w-sm rounded-media border border-border bg-surface p-4">
        <div className="mb-3 flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-border" />
          <span className="h-2 w-2 rounded-full bg-border" />
          <span className="h-2 w-2 rounded-full bg-border" />
        </div>
        <div className="flex h-24 items-center justify-center rounded-card bg-bg text-primary">
          {isErp ? (
            <LayoutDashboard className="h-8 w-8" aria-hidden="true" />
          ) : (
            <Monitor className="h-8 w-8" aria-hidden="true" />
          )}
        </div>
        <div className="mt-3 h-2.5 w-2/3 rounded-full bg-border" />
        <div className="mt-2 h-2.5 w-1/2 rounded-full bg-border/60" />
      </div>
      <p className="text-center font-mono text-[10px] uppercase tracking-wider text-primary">
        {isErp ? "System dashboard preview" : "Web mockup preview"}
      </p>
    </div>
  );
}

export function ProjectGallery({ project, className = "" }: ProjectGalleryProps) {
  const [active, setActive] = useState(0);
  const images = project.media.images;
  const hasImages = images.length > 0;

  const goTo = (index: number) => {
    if (!hasImages) return;
    setActive((index + images.length) % images.length);
  };

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-media border border-border bg-surface">
        {hasImages ? (
          <Image
            src={images[active]}
            alt={`${project.name} — screenshot ${active + 1}`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        ) : (
          <MediaPlaceholder project={project} />
        )}
      </div>

      {hasImages && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            aria-label="Previous screenshot"
            onClick={() => goTo(active - 1)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-text-muted transition-colors duration-150 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Screenshots">
            {images.map((image, index) => (
              <button
                key={image}
                type="button"
                role="tab"
                aria-selected={index === active}
                aria-label={`Show screenshot ${index + 1}`}
                onClick={() => goTo(index)}
                className={`h-1.5 rounded-full transition-all duration-150 ${
                  index === active ? "w-5 bg-primary" : "w-1.5 bg-border"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label="Next screenshot"
            onClick={() => goTo(active + 1)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-text-muted transition-colors duration-150 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
