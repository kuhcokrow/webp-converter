import { uploadForConversion, type ConvertFileResult } from "./convert-file";
import type { DocumentDirection } from "./types";

export function convertDocument(
  file: File,
  direction: DocumentDirection,
  onProgress?: (fraction: number) => void
): Promise<ConvertFileResult> {
  const formData = new FormData();
  formData.set("file", file);
  formData.set("direction", direction);

  const ext = direction === "md-to-docx" ? "docx" : "md";
  return uploadForConversion("/api/document/convert", formData, file, `${file.name}.${ext}`, onProgress);
}
