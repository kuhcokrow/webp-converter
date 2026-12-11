"use client";

import * as React from "react";
import { ArrowRightLeft } from "lucide-react";
import { Dropzone } from "@/components/converter/dropzone";
import { FileList } from "@/components/converter/file-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { convertDocument } from "@/lib/converter/convert-document";
import { zipResults } from "@/lib/converter/zip-results";
import { MAX_FILE_SIZE, MAX_FILES } from "@/lib/converter/types";
import type { DocumentDirection, FileJob } from "@/lib/converter/types";

const DIRECTIONS: {
  value: DocumentDirection;
  title: string;
  hint: string;
  accept: string[];
  formats: string[];
  label: string;
}[] = [
  {
    value: "md-to-docx",
    title: "Markdown → DOCX",
    hint: "Text to Word document",
    accept: [".md", ".markdown", "text/markdown"],
    formats: ["MD", "Markdown"],
    label: "Markdown files",
  },
  {
    value: "docx-to-md",
    title: "DOCX → Markdown",
    hint: "Word document to text",
    accept: [".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
    formats: ["DOCX"],
    label: "Word documents",
  },
];

export function DocumentConverter() {
  const [jobs, setJobs] = React.useState<FileJob[]>([]);
  const [direction, setDirection] = React.useState<DocumentDirection>("md-to-docx");
  const [globalError, setGlobalError] = React.useState<string | null>(null);
  const [zipping, setZipping] = React.useState(false);

  const current = DIRECTIONS.find((d) => d.value === direction)!;
  const isConverting = jobs.some((j) => j.status === "converting");

  const addFiles = (files: File[]) => {
    setGlobalError(null);

    const oversized = files.filter((f) => f.size > MAX_FILE_SIZE);
    const accepted = files.filter((f) => f.size <= MAX_FILE_SIZE);

    if (oversized.length > 0) {
      setGlobalError(`${oversized.length} file(s) exceed the 25 MB limit and were skipped.`);
    }

    setJobs((prev) => {
      const room = MAX_FILES - prev.length;
      if (room <= 0) {
        setGlobalError(`Maximum of ${MAX_FILES} files per batch reached.`);
        return prev;
      }
      const toAdd = accepted.slice(0, room).map((file) => ({
        id: crypto.randomUUID(),
        file,
        status: "pending" as const,
        originalSize: file.size,
      }));
      if (accepted.length > toAdd.length) {
        setGlobalError(`Maximum of ${MAX_FILES} files per batch — some files were skipped.`);
      }
      return [...prev, ...toAdd];
    });
  };

  const removeJob = (id: string) => {
    setJobs((prev) => {
      const job = prev.find((j) => j.id === id);
      if (job?.resultUrl) URL.revokeObjectURL(job.resultUrl);
      return prev.filter((j) => j.id !== id);
    });
  };

  const clearAll = () => {
    setJobs((prev) => {
      for (const job of prev) {
        if (job.resultUrl) URL.revokeObjectURL(job.resultUrl);
      }
      return [];
    });
    setGlobalError(null);
  };

  const changeDirection = (value: DocumentDirection) => {
    if (value === direction) return;
    clearAll();
    setDirection(value);
  };

  const convertAll = async () => {
    const pending = jobs.filter((j) => j.status === "pending" || j.status === "error");

    for (const job of pending) {
      setJobs((prev) =>
        prev.map((j) =>
          j.id === job.id ? { ...j, status: "converting", error: undefined, progress: 0 } : j
        )
      );

      try {
        const result = await convertDocument(job.file, direction, (progress) => {
          setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, progress } : j)));
        });
        const resultUrl = URL.createObjectURL(result.blob);
        setJobs((prev) =>
          prev.map((j) =>
            j.id === job.id
              ? {
                  ...j,
                  status: "done",
                  convertedSize: result.convertedSize,
                  resultUrl,
                  resultFilename: result.filename,
                  resultBlob: result.blob,
                }
              : j
          )
        );
      } catch (error) {
        setJobs((prev) =>
          prev.map((j) =>
            j.id === job.id
              ? {
                  ...j,
                  status: "error",
                  error: error instanceof Error ? error.message : "Conversion failed",
                }
              : j
          )
        );
      }
    }
  };

  const hasConvertibleJobs = jobs.some((j) => j.status === "pending" || j.status === "error");
  const doneJobs = jobs.filter((j) => j.status === "done");

  const downloadAllAsZip = async () => {
    setZipping(true);
    try {
      const blob = await zipResults(doneJobs);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "converted-documents.zip";
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setZipping(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <Card className="p-1.5 shadow-lg shadow-primary/5 sm:p-2">
        <CardContent className="flex flex-col gap-6">
          <Dropzone
            onFiles={addFiles}
            disabled={isConverting}
            accept={current.accept}
            formats={current.formats}
            label={current.label}
          />

          <div className="flex flex-col gap-4 rounded-xl border border-border bg-linear-to-b from-muted/40 to-muted/10 p-4 sm:p-6">
            <div className="flex items-center gap-2">
              <ArrowRightLeft className="size-4 text-primary" />
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Conversion direction
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DIRECTIONS.map((d) => (
                <button
                  key={d.value}
                  type="button"
                  disabled={isConverting}
                  onClick={() => changeDirection(d.value)}
                  className={cn(
                    "flex flex-col items-start gap-0.5 rounded-lg border-2 px-3 py-2 text-left transition-all disabled:pointer-events-none disabled:opacity-50",
                    direction === d.value
                      ? "border-primary bg-primary/5 shadow-sm"
                      : "border-border bg-background hover:border-primary/40"
                  )}
                >
                  <span
                    className={cn("text-sm font-semibold", direction === d.value && "text-primary")}
                  >
                    {d.title}
                  </span>
                  <span className="text-[0.7rem] text-muted-foreground">{d.hint}</span>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {globalError && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {globalError}
        </div>
      )}

      {jobs.length > 0 && (
        <div className="flex items-center justify-between px-1">
          <h2 className="font-heading text-sm font-semibold text-muted-foreground">
            {jobs.length} file{jobs.length === 1 ? "" : "s"}
          </h2>
          {doneJobs.length > 0 && (
            <span className="text-xs text-muted-foreground">{doneJobs.length} converted</span>
          )}
        </div>
      )}

      <FileList jobs={jobs} onRemove={removeJob} />

      {jobs.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={convertAll}
            disabled={!hasConvertibleJobs || isConverting}
            size="lg"
            className="px-6 shadow-md shadow-primary/25"
          >
            {isConverting
              ? "Converting…"
              : `Convert ${jobs.length} file${jobs.length === 1 ? "" : "s"}`}
          </Button>

          {doneJobs.length > 1 && (
            <Button
              onClick={downloadAllAsZip}
              disabled={zipping}
              variant="outline"
              size="lg"
              className="px-6"
            >
              {zipping ? "Zipping…" : `Download all as ZIP (${doneJobs.length})`}
            </Button>
          )}

          <Button
            onClick={clearAll}
            disabled={isConverting}
            variant="ghost"
            size="lg"
            className="px-6 text-muted-foreground"
          >
            Clear all
          </Button>
        </div>
      )}
    </div>
  );
}
