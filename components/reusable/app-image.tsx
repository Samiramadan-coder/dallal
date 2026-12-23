import NextImage, { type ImageProps } from "next/image";

// next/image for every picture on the site. API images (absolute URLs) skip
// the /_next/image optimizer: the API already serves sized WebP thumbnails,
// and on a cold cache (first visit, a phone asking for new widths) a page of
// cards sends the optimizer dozens of fetch-and-resize jobs at once, some of
// which time out and leave the photo blank. Files in /public stay optimized.
export default function Image(props: ImageProps) {
  const remote = typeof props.src === "string" && /^https?:\/\//.test(props.src);
  return <NextImage unoptimized={remote} {...props} />;
}
