import { DocumentConverter } from "@/components/document/document-converter";
import { Badge } from "@/components/ui/badge";

export default function DocumentMarkdownDocxPage() {
  return (
    <main className="relative flex flex-1 flex-col items-center overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-180 bg-[radial-gradient(ellipse_50%_40%_at_20%_-10%,var(--color-primary)/25%,transparent),radial-gradient(ellipse_40%_35%_at_85%_5%,var(--color-chart-3)/20%,transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,transparent,var(--color-background)_70%)]"
      />

      <div className="flex w-full flex-col items-center px-6 pt-20 pb-16 sm:pt-28">
        <div className="flex flex-col items-center gap-5 text-center">
          <Badge className="gap-1.5 border-primary/20 bg-primary/10 px-3 py-1 text-primary shadow-sm">
            <span className="size-1.5 animate-pulse rounded-full bg-primary" />
            Document converter
          </Badge>

          <h1 className="text-balance font-heading text-5xl font-semibold tracking-tight sm:text-7xl">
            Markdown to Word.
            <br />
            <span className="bg-linear-to-r from-primary via-chart-2 to-chart-3 bg-clip-text text-transparent">
              And back again.
            </span>
          </h1>
          <p className="max-w-lg text-balance text-muted-foreground sm:text-lg">
            Turn Markdown into DOCX with headings, lists, tables and code blocks intact — or
            extract clean Markdown from any Word document.
          </p>
        </div>

        <div className="mt-14 w-full">
          <DocumentConverter />
        </div>
      </div>
    </main>
  );
}
