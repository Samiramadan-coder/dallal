// Bulk upload's limits, checked before sending. Usable on the server and in
// the browser

import type { BulkUploadStatus } from "@/types/listing";

const MB = 1024 * 1024;

// The API's: xlsx / csv up to 10 MB and 5,000 rows
export const MAX_SHEET_BYTES = 10 * MB;
export const MAX_ROWS = 5000;
export const SHEET_ACCEPT =
  ".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv";
export const ZIP_ACCEPT = ".zip,application/zip,application/x-zip-compressed";

// Ours: the sheet and the photos travel in one Server Action, which
// next.config.ts caps at 16 MB (kept a little under for the multipart overhead)
export const MAX_TOTAL_BYTES = 15 * MB;

// Still working in the background: poll until it settles
export const WORKING: ReadonlySet<BulkUploadStatus> = new Set(["validating", "processing"]);

export const POLL_MS = 2500;

// The URL param that keeps the current upload across reloads
export const UPLOAD_PARAM = "upload";

const isSheet = (file: File) => /\.(xlsx|csv)$/i.test(file.name);
const isZip = (file: File) => /\.zip$/i.test(file.name);

// A key of "ListingTools.upload.errors", or null when the files can be sent
export function checkBulkFiles(
  sheet: File | null,
  photos: File | null,
): "sheetMissing" | "sheetType" | "sheetSize" | "zipType" | "totalSize" | null {
  if (!sheet) return "sheetMissing";
  if (!isSheet(sheet)) return "sheetType";
  if (sheet.size > MAX_SHEET_BYTES) return "sheetSize";
  if (photos && !isZip(photos)) return "zipType";
  if (sheet.size + (photos?.size ?? 0) > MAX_TOTAL_BYTES) return "totalSize";
  return null;
}
