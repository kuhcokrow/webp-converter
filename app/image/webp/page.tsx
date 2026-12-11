import { Converter } from "@/components/converter/converter";
import { Badge } from "@/components/ui/badge";
import { Upload, SlidersHorizontal, Download } from "lucide-react";

const steps = [
  {
    icon: Upload,
    title: "Drop your images",
    description: "Drag in JPG, PNG, GIF, BMP or TIFF files — or browse to pick them.",
  },
  {
    icon: SlidersHorizontal,
    title: "Tune the output",
    description: "Pick WebP or AVIF, set quality, resize, and strip metadata if you want.",
  },
  {
    icon: Download,
    title: "Download instantly",
    description: "Grab each file individually, or zip the whole batch in one click.",
  },
];

export default function ImageWebpPage() {
  return (
    <main className="relative flex flex-1 flex-col items-center overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-180 bg-[radial-gradient(ellipse_50%_40%_at_20%_-10%,var(--color-primary)/25%,transparent),radial-gradient(ellipse_40%_35%_at_85%_5%,var(--color-chart-2)/20%,transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,transparent,var(--color-background)_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] bg-size-[24px_24px] opacity-40 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]"
      />

      <div className="flex w-full flex-col items-center px-6 pt-20 pb-10 sm:pt-28">
        <div className="flex flex-col items-center gap-5 text-center">
          <Badge className="gap-1.5 border-primary/20 bg-primary/10 px-3 py-1 text-primary shadow-sm">
            <span className="size-1.5 animate-pulse rounded-full bg-primary" />
            Fast, private, in-browser upload
          </Badge>

          <h1 className="text-balance font-heading text-5xl font-semibold tracking-tight sm:text-7xl">
            Shrink your images.
            <br />
            <span className="bg-linear-to-r from-primary via-chart-2 to-chart-3 bg-clip-text text-transparent">
              Keep the quality.
            </span>
          </h1>
          <p className="max-w-lg text-balance text-muted-foreground sm:text-lg">
            Convert JPG, PNG, GIF, BMP and TIFF to modern WebP or AVIF —
            smaller files, same great quality, right in your browser.
          </p>

          <dl className="mt-2 flex items-center gap-6 text-sm sm:gap-10">
            <div className="flex flex-col items-center gap-0.5">
              <dt className="sr-only">Max batch size</dt>
              <dd className="font-heading text-2xl font-semibold">20</dd>
              <span className="text-xs text-muted-foreground">files/batch</span>
            </div>
            <div className="h-8 w-px bg-border" aria-hidden />
            <div className="flex flex-col items-center gap-0.5">
              <dt className="sr-only">Formats supported</dt>
              <dd className="font-heading text-2xl font-semibold">6</dd>
              <span className="text-xs text-muted-foreground">formats in</span>
            </div>
            <div className="h-8 w-px bg-border" aria-hidden />
            <div className="flex flex-col items-center gap-0.5">
              <dt className="sr-only">Server upload</dt>
              <dd className="font-heading text-2xl font-semibold">0</dd>
              <span className="text-xs text-muted-foreground">data stored</span>
            </div>
          </dl>
        </div>

        <div className="mt-14 w-full">
          <Converter />
        </div>
      </div>

      <div className="w-full border-t border-border bg-muted/20 px-6 py-16 sm:py-20">
        <div className="mx-auto grid w-full max-w-4xl gap-8 sm:grid-cols-3">
          {steps.map((step, i) => (
            <div key={step.title} className="relative flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md shadow-primary/25">
                  <step.icon className="size-4.5" />
                </div>
                <span className="font-heading text-sm font-semibold text-muted-foreground">
                  Step {i + 1}
                </span>
              </div>
              <h3 className="font-heading text-lg font-semibold">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
