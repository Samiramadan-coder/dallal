// The API's limits for listing media (POST /listings/{id}/media), checked
// before uploading. The count per listing depends on the plan: the API
// answers 422 plan_limit. Usable on the server and in the browser

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const VIDEO_TYPES = ["video/mp4", "video/quicktime"];

const MB = 1024 * 1024;
export const MAX_PHOTO_BYTES = 10 * MB;
export const MAX_VIDEO_BYTES = 50 * MB;

export const MEDIA_ACCEPT = [...PHOTO_TYPES, ...VIDEO_TYPES].join(",");

// A key of "ListingForm.photos", or null when the file can be sent
export function checkMediaFile(
  file: File,
  hasVideo: boolean,
): "wrongType" | "photoTooBig" | "videoTooBig" | "oneVideo" | null {
  if (PHOTO_TYPES.includes(file.type)) {
    return file.size > MAX_PHOTO_BYTES ? "photoTooBig" : null;
  }
  if (VIDEO_TYPES.includes(file.type)) {
    if (hasVideo) return "oneVideo";
    return file.size > MAX_VIDEO_BYTES ? "videoTooBig" : null;
  }
  return "wrongType";
}
