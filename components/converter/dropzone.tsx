"use client";

import * as React from "react";
import { UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";
import { ACCEPTED_MIME_TYPES } from "@/lib/converter/types";

interface DropzoneProps {
  onFiles: (files: File[]) => void;
  disabled?: boolean;
  accept?: string[];
  formats?: string[];
  label?: string;
}

export function Dropzone({
  onFiles,
  disabled,
  accept = ACCEPTED_MIME_TYPES,
  formats = ["JPG", "PNG", "GIF", "BMP", "TIFF", "WebP"],
  label = "images",
}: DropzoneProps) {
  const [isDragActive, setIsDragActive] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    onFiles(Array.from(fileList));
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Upload ${label} by dragging and dropping or pressing Enter to browse files`}
      className={cn(
        "group relative flex flex-col items-center justify-center gap-4 overflow-hidden rounded-xl border-2 border-dashed p-10 text-center transition-all cursor-pointer sm:p-16",
        isDragActive
          ? "border-primary bg-primary/5 scale-[0.99] shadow-[0_0_0_4px_var(--color-primary)/10%]"
          : "border-border hover:border-primary/40 hover:bg-primary/3",
        disabled && "pointer-events-none opacity-50"
      )}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragActive(true);
      }}
      onDragLeave={() => setIsDragActive(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragActive(false);
        handleFiles(e.dataTransfer.files);
      }}
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_0%,var(--color-primary)/10%,transparent_70%)] opacity-0 transition-opacity",
          isDragActive && "opacity-100",
          "group-hover:opacity-100"
        )}
      />

      <div
        className={cn(
          "flex size-16 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-chart-2 text-primary-foreground shadow-lg shadow-primary/30 transition-transform duration-300",
          isDragActive && "scale-110 rotate-3",
          "group-hover:scale-105 group-hover:-rotate-2"
        )}
      >
        <UploadCloud className="size-7" />
      </div>

      <div className="flex flex-col gap-1.5">
        <p className="text-base font-semibold">
          Drag &amp; drop {label} here, or{" "}
          <span className="text-primary underline-offset-4 group-hover:underline">
            browse
          </span>
        </p>
        <p className="text-xs text-muted-foreground">
          Up to 25 MB per file &middot; 20 files per batch
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {formats.map((fmt) => (
          <span
            key={fmt}
            className="rounded-full border border-border bg-background px-2.5 py-0.5 text-[0.7rem] font-medium text-muted-foreground"
          >
            {fmt}
          </span>
        ))}
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={accept.join(",")}
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
