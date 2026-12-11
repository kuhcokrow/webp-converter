import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { docxToMarkdown, markdownToDocx, sanitizeBaseName } from "@/lib/core";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB
const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const directionSchema = z.enum(["md-to-docx", "docx-to-md"]);

function isZip(buffer: Buffer): boolean {
  return buffer.length >= 4 && buffer.readUInt32LE(0) === 0x04034b50;
}

export async function POST(request: NextRequest) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart/form-data request" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing required field: file" }, { status: 400 });
  }

  const direction = directionSchema.safeParse(formData.get("direction"));
  if (!direction.success) {
    return NextResponse.json({ error: "Invalid conversion direction" }, { status: 400 });
  }

  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: "File exceeds the maximum allowed size (25 MB)" },
      { status: 413 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const baseName = sanitizeBaseName(file.name);

  try {
    if (direction.data === "md-to-docx") {
      if (isZip(buffer)) {
        return NextResponse.json({ error: "File is not a Markdown text file" }, { status: 415 });
      }
      const result = await markdownToDocx(buffer.toString("utf8"));
      return fileResponse(result, `${baseName}.docx`, DOCX_MIME, buffer.byteLength);
    }

    if (!isZip(buffer)) {
      return NextResponse.json({ error: "File is not a valid DOCX document" }, { status: 415 });
    }
    const markdown = await docxToMarkdown(buffer);
    const result = Buffer.from(markdown, "utf8");
    return fileResponse(result, `${baseName}.md`, "text/markdown; charset=utf-8", buffer.byteLength);
  } catch (error) {
    console.error("Unexpected error during document conversion", error);
    return NextResponse.json(
      { error: "File could not be converted as a valid document" },
      { status: 400 }
    );
  }
}

function fileResponse(result: Buffer, filename: string, contentType: string, originalSize: number) {
  return new NextResponse(new Uint8Array(result), {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${filename}"`,
      "X-Original-Size": String(originalSize),
      "X-Converted-Size": String(result.byteLength),
    },
  });
}
