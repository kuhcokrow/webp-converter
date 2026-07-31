"use client";

import { ImagePlay, Maximize2, ShieldOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { ConvertSettings, OutputFormat } from "@/lib/converter/types";

interface SettingsPanelProps {
  settings: ConvertSettings;
  onChange: (settings: ConvertSettings) => void;
  disabled?: boolean;
}

const FORMATS: { value: OutputFormat; label: string; hint: string }[] = [
  { value: "webp", label: "WebP", hint: "Best all-round" },
  { value: "avif", label: "AVIF", hint: "Smallest size" },
];

export function SettingsPanel({ settings, onChange, disabled }: SettingsPanelProps) {
  return (
    <div className="flex flex-col gap-6 rounded-xl border border-border bg-linear-to-b from-muted/40 to-muted/10 p-4 sm:p-6">
      <div className="flex items-center gap-2">
        <ImagePlay className="size-4 text-primary" />
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Conversion settings
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 sm:gap-10">
        <div className="flex flex-col gap-2.5">
          <span className="text-sm font-medium">Output format</span>
          <div className="grid grid-cols-2 gap-2">
            {FORMATS.map((fmt) => (
              <button
                key={fmt.value}
                type="button"
                disabled={disabled}
                onClick={() => onChange({ ...settings, format: fmt.value })}
                className={cn(
                  "flex flex-col items-start gap-0.5 rounded-lg border-2 px-3 py-2 text-left transition-all disabled:pointer-events-none disabled:opacity-50",
                  settings.format === fmt.value
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-border bg-background hover:border-primary/40"
                )}
              >
                <span
                  className={cn(
                    "text-sm font-semibold",
                    settings.format === fmt.value && "text-primary"
                  )}
                >
                  {fmt.label}
                </span>
                <span className="text-[0.7rem] text-muted-foreground">{fmt.hint}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <label htmlFor="quality" className="flex items-center justify-between text-sm font-medium">
            <span>Quality</span>
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary tabular-nums">
              {settings.quality}
            </span>
          </label>
          <input
            id="quality"
            type="range"
            min={1}
            max={100}
            step={1}
            value={settings.quality}
            disabled={disabled}
            onChange={(e) => onChange({ ...settings, quality: Number(e.target.value) })}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-border accent-primary disabled:cursor-not-allowed disabled:opacity-50"
          />
          <div className="flex justify-between text-[0.7rem] text-muted-foreground">
            <span>Smaller file</span>
            <span>Higher quality</span>
          </div>
        </div>
      </div>

      <div className="grid gap-4 border-t border-border pt-6 sm:grid-cols-3 sm:items-end sm:gap-6">
        <div className="flex flex-col gap-2">
          <label htmlFor="maxWidth" className="flex items-center gap-1.5 text-sm font-medium">
            <Maximize2 className="size-3.5 text-muted-foreground" />
            Max width (px)
          </label>
          <Input
            id="maxWidth"
            type="number"
            min={1}
            placeholder="Original"
            className="bg-background"
            value={settings.maxWidth ?? ""}
            disabled={disabled}
            onChange={(e) =>
              onChange({
                ...settings,
                maxWidth: e.target.value ? Number(e.target.value) : undefined,
              })
            }
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="maxHeight" className="text-sm font-medium">
            Max height (px)
          </label>
          <Input
            id="maxHeight"
            type="number"
            min={1}
            placeholder="Original"
            className="bg-background"
            value={settings.maxHeight ?? ""}
            disabled={disabled}
            onChange={(e) =>
              onChange({
                ...settings,
                maxHeight: e.target.value ? Number(e.target.value) : undefined,
              })
            }
          />
        </div>

        <label
          htmlFor="stripMetadata"
          className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium"
        >
          <Checkbox
            id="stripMetadata"
            checked={settings.stripMetadata}
            disabled={disabled}
            onCheckedChange={(checked) =>
              onChange({ ...settings, stripMetadata: checked === true })
            }
          />
          <ShieldOff className="size-3.5 text-muted-foreground" />
          Strip EXIF
        </label>
      </div>
    </div>
  );
}
