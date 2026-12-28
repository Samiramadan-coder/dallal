import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";

import { getListing } from "@/lib/api/listings";
import { isUnavailable } from "@/lib/listing-page";
import { mediaUrl } from "@/lib/listing-media";

export const alt = "Listing on Dallal Hoolee";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The renderer draws JPEG and PNG only, and can't shape Arabic
const DRAWABLE = ["image/jpeg", "image/png"];
const ARABIC = /[؀-ۿݐ-ݿ]/;

async function photo(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await fetch(url, { next: { revalidate: 3600 } });
    const type = res.headers.get("content-type")?.split(";")[0] ?? "";
    if (!res.ok || !DRAWABLE.includes(type)) return null;
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  } catch (error) {
    console.error("[listing] failed to load the cover for the share image", error);
    return null;
  }
}

// The share card: cover photo, price, title and brand
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const listingId = Number((await params).id);
  const listing = Number.isInteger(listingId) && listingId > 0 ? await getListing(listingId) : null;
  if (!listing || isUnavailable(listing)) notFound();

  const cover = await photo(mediaUrl(listing.media.find((media) => media.kind === "photo")?.url));
  const price = `${listing.price.currency} ${new Intl.NumberFormat("en").format(listing.price.amount)}`;
  const title = ARABIC.test(listing.title) ? null : listing.title.slice(0, 80);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0A2A1C", color: "#FBF8F1" }}>
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" width={630} height={630} style={{ objectFit: "cover" }} />
        )}
        <div
          style={{
            display: "flex",
            flex: 1,
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 56,
          }}
        >
          <div style={{ display: "flex", fontSize: 34, color: "#E8D5A0" }}>Dallal Hoolee</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {title && <div style={{ display: "flex", fontSize: 40 }}>{title}</div>}
            <div style={{ display: "flex", fontSize: 68, color: "#D4AF37" }}>{price}</div>
            {listing.karat && <div style={{ display: "flex", fontSize: 32 }}>{`${listing.karat}K`}</div>}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
