"use client";

import { UploadCloud } from "lucide-react";
import { useRef, useState } from "react";
import type { DragEvent } from "react";

export interface FileDropzoneProps {
  onFiles?: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  label?: string;
  description?: string;
  /** Optional existing/preview image URL rendered as a background fill. */
  previewUrl?: string;
  previewAlt?: string;
  disabled?: boolean;
  className?: string;
}

const cx = (...parts: Array<string | false | undefined | null>) =>
  parts.filter(Boolean).join(" ");

export function FileDropzone({
  onFiles,
  accept = "image/*",
  multiple = false,
  label = "Upload image",
  description = "Drag and drop a file here, or click to browse.",
  previewUrl,
  previewAlt = "Upload preview",
  disabled = false,
  className,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    onFiles?.(Array.from(files));
  };

  const handleDragOver = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (!disabled) handleFiles(event.dataTransfer.files);
  };

  return (
    <div className={cx("flex flex-col gap-3", className)}>
      <button
        type="button"
        disabled={disabled}
        aria-label={label}
        onClick={() => inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cx(
          "flex w-full flex-col items-center justify-center gap-3 rounded-input border border-dashed px-6 py-10 text-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
          isDragging
            ? "border-primary bg-primary-tint"
            : "border-border bg-surface hover:bg-primary-tint",
          disabled && "cursor-not-allowed opacity-50"
        )}
      >
        {previewUrl ? (
          <div
            role="img"
            aria-label={previewAlt}
            className="h-32 w-full rounded-card border border-border bg-cover bg-center"
            style={{ backgroundImage: `url("${previewUrl}")` }}
          />
        ) : (
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-tint text-primary">
            <UploadCloud className="h-5 w-5" aria-hidden="true" />
          </span>
        )}
        <span className="text-sm font-medium text-text">{label}</span>
        <span className="max-w-xs text-xs text-text-muted">{description}</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
        }}
      />
    </div>
  );
}
