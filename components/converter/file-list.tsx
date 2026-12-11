"use client";

import * as React from "react";
import { FileText, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { FileJob } from "@/lib/converter/types";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function statusBadge(job: FileJob) {
  switch (job.status) {
    case "pending":
      return <Badge variant="outline">Pending</Badge>;
    case "converting":
      return <Badge>Converting…</Badge>;
    case "done":
      return (
        <Badge variant="secondary" className="bg-green-600/10 text-green-700 dark:text-green-500">
          Done
        </Badge>
      );
    case "error":
      return <Badge variant="destructive">Error</Badge>;
  }
}

function Thumbnail({ file }: { file: File }) {
  if (!file.type.startsWith("image/")) {
    return (
      <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <FileText className="size-5" />
      </div>
    );
  }
  return <ImageThumbnail file={file} />;
}

function ImageThumbnail({ file }: { file: File }) {
  const url = React.useMemo(() => URL.createObjectURL(file), [file]);
  React.useEffect(() => () => URL.revokeObjectURL(url), [url]);

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt="" className="size-11 shrink-0 rounded-lg object-cover" />;
}

interface FileListProps {
  jobs: FileJob[];
  onRemove: (id: string) => void;
}

export function FileList({ jobs, onRemove }: FileListProps) {
  if (jobs.length === 0) return null;

  return (
    <ul className="flex flex-col gap-2.5">
      {jobs.map((job) => {
        const savings =
          job.status === "done" && job.convertedSize !== undefined
            ? Math.round((1 - job.convertedSize / job.originalSize) * 100)
            : null;

        return (
          <li
            key={job.id}
            className={cn(
              "group flex flex-col gap-3 rounded-xl border border-border bg-card p-3 shadow-xs transition-all hover:border-primary/30 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between",
              job.status === "error" && "border-destructive/30 bg-destructive/5",
              job.status === "done" && "border-primary/20"
            )}
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative shrink-0 overflow-hidden rounded-lg ring-1 ring-border">
                <Thumbnail file={job.file} />
                {savings !== null && savings > 0 && (
                  <span className="absolute inset-x-0 bottom-0 bg-primary/90 py-0.5 text-center text-[0.6rem] font-bold text-primary-foreground">
                    -{savings}%
                  </span>
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="truncate text-sm font-medium">{job.file.name}</span>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  {statusBadge(job)}
                  <span className="tabular-nums">{formatBytes(job.originalSize)}</span>
                  {job.status === "done" && job.convertedSize !== undefined && (
                    <>
                      <span aria-hidden>&rarr;</span>
                      <span className="font-medium text-foreground tabular-nums">
                        {formatBytes(job.convertedSize)}
                      </span>
                    </>
                  )}
                  {job.status === "error" && job.error && (
                    <span className="text-destructive">{job.error}</span>
                  )}
                </div>
                {job.status === "converting" && (
                  <Progress value={(job.progress ?? 0) * 100} className="h-1.5 w-full max-w-48" />
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
              {job.status === "done" && job.resultUrl && (
                <Button asChild size="sm" className="shadow-sm shadow-primary/20">
                  <a href={job.resultUrl} download={job.resultFilename}>
                    Download
                  </a>
                </Button>
              )}
              <Button
                size="icon-sm"
                variant="ghost"
                onClick={() => onRemove(job.id)}
                aria-label={`Remove ${job.file.name}`}
                className="text-muted-foreground opacity-60 group-hover:opacity-100"
              >
                <X className="size-4" />
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
