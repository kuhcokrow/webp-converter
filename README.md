Image converter web app — upload JPG, PNG, GIF, BMP or TIFF images and convert them to modern **WebP** or **AVIF** format.

## Getting Started

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

Other scripts:

```bash
pnpm build   # production build (webpack — see Deployment notes below)
pnpm start   # run production build
pnpm lint    # eslint
```

## Features

- Drag-and-drop or file picker upload, multiple files at once
- Convert to WebP or AVIF with adjustable quality (1–100)
- Optional resize (max width/height) and EXIF metadata stripping (on by default)
- Per-file progress, size comparison (original vs converted), and error states
- Download individual results, or all results at once as a ZIP (zipped client-side)
- Limits: 25 MB per file, 20 files per batch; input type verified by magic bytes, not file extension

## Architecture

Conversion happens server-side via [sharp](https://sharp.pixelplumbing.com/), not in the browser, for better quality/consistency and broader format support.

```
app/
├── page.tsx                    # Converter page (client UI)
└── api/convert/route.ts        # POST /api/convert — thin handler: parse, validate, call service, map errors

components/converter/           # Dropzone, settings panel, file list, orchestrator

lib/
├── converter/                  # Client-side types, XHR-based fetch helper (upload/download progress), ZIP helper (jszip)
└── core/                       # Framework-agnostic conversion logic
    ├── domain/types.ts         # ConversionOptions, ConversionResult, domain errors
    ├── services/               # ImageProcessor interface + ConversionService (orchestration)
    └── adapters/                # SharpImageProcessor (only place that imports sharp) + magic-byte type detection
```

Layering rule: the API route never touches sharp directly — it calls `ConversionService`, which depends on the `ImageProcessor` interface implemented by `SharpImageProcessor`.

### API

`POST /api/convert` — `multipart/form-data` with fields `file`, `format` (`webp` | `avif`), `quality` (1–100), and optionally `maxWidth`, `maxHeight`, `stripMetadata` (`"true"` | `"false"`, default strip). Responds with the converted file as binary, plus `X-Original-Size` / `X-Converted-Size` headers. Errors: `400` invalid input, `413` file too large, `415` unsupported format, `500` unexpected.

No database or persistent storage — conversion is in-memory per request.

## Deployment notes (Vercel)

The production build script is `next build --webpack`, not the Turbopack default. This is required: Next.js 16 uses Turbopack by default for `next build`, but Turbopack fails to trace/bundle `sharp`'s native binary (`@img/sharp-linux-x64`) into the serverless function, causing a runtime crash on Vercel (`ERR_DLOPEN_FAILED: libvips-cpp.so`) even though the binary installs correctly. Building with webpack restores Next.js's standard file-tracing step ("Collecting build traces"), which bundles the native module correctly. See the Deviation Log in `PLAN.MD` for the full investigation.

Also make sure `sharp` is **not** listed under `ignoredBuiltDependencies` in `pnpm-workspace.yaml` — that setting blocks pnpm from installing sharp's platform-specific binaries.
