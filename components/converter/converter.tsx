"use client";

import * as React from "react";
import { Dropzone } from "./dropzone";
import { SettingsPanel } from "./settings-panel";
import { FileList } from "./file-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { convertFile } from "@/lib/converter/convert-file";
import { zipResults } from "@/lib/converter/zip-results";
import { MAX_FILE_SIZE, MAX_FILES } from "@/lib/converter/types";
import type { ConvertSettings, FileJob } from "@/lib/converter/types";

export function Converter() {
  const [jobs, setJobs] = React.useState<FileJob[]>([]);
  const [settings, setSettings] = React.useState<ConvertSettings>({
    format: "webp",
    quality: 80,
    stripMetadata: true,
  });
  const [globalError, setGlobalError] = React.useState<string | null>(null);
  const [zipping, setZipping] = React.useState(false);

  const isConverting = jobs.some((j) => j.status === "converting");

  const addFiles = (files: File[]) => {
    setGlobalError(null);

    const oversized = files.filter((f) => f.size > MAX_FILE_SIZE);
    const accepted = files.filter((f) => f.size <= MAX_FILE_SIZE);

    if (oversized.length > 0) {
      setGlobalError(
        `${oversized.length} file(s) exceed the 25 MB limit and were skipped.`
      );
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

  const convertAll = async () => {
    const pending = jobs.filter((j) => j.status === "pending" || j.status === "error");

    for (const job of pending) {
      setJobs((prev) =>
        prev.map((j) =>
          j.id === job.id ? { ...j, status: "converting", error: undefined, progress: 0 } : j
        )
      );

      try {
        const result = await convertFile(job.file, settings, (progress) => {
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
      a.download = "converted-images.zip";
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
          <Dropzone onFiles={addFiles} disabled={isConverting} />
          <SettingsPanel settings={settings} onChange={setSettings} disabled={isConverting} />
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
            <span className="text-xs text-muted-foreground">
              {doneJobs.length} converted
            </span>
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
            {isConverting ? "Converting…" : `Convert ${jobs.length} file${jobs.length === 1 ? "" : "s"}`}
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
