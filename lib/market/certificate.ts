// The lab certificate of a material: JPEG / PNG / PDF up to 5 MB

export const CERTIFICATE_ACCEPT = "image/jpeg,image/png,application/pdf";
const MAX_BYTES = 5 * 1024 * 1024;

// The message key of what's wrong with the file, or null
export function checkCertificate(file: File): "wrongType" | "tooBig" | null {
  if (!CERTIFICATE_ACCEPT.split(",").includes(file.type)) return "wrongType";
  return file.size > MAX_BYTES ? "tooBig" : null;
}
