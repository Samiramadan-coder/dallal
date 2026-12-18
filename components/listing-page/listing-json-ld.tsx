import { mediaUrl } from "@/lib/listing-media";
import type { Listing } from "@/types/listing";
import type { StoreReviewsSummary } from "@/types/store-page";

const AVAILABILITY = {
  active: "https://schema.org/InStock",
  reserved: "https://schema.org/LimitedAvailability",
  sold: "https://schema.org/SoldOut",
} as const;

const CONDITION: Record<string, string> = {
  new: "https://schema.org/NewCondition",
  new_unworn: "https://schema.org/NewCondition",
};

// schema.org Product with its offer, for search engines. `url` is the
// page's address (absolute when the site URL is configured)
export default function ListingJsonLd({
  listing,
  url,
  sellerReviews,
  unavailable = false,
}: {
  listing: Listing;
  url: string;
  // The store's rating: it rates the seller, not this item
  sellerReviews?: StoreReviewsSummary;
  // The store is paused or suspended
  unavailable?: boolean;
}) {
  const condition =
    String(listing.attributes.condition ?? listing.attributes.watch_condition ?? "") || null;
  const images = listing.media
    .filter((media) => media.kind === "photo")
    .map((media) => mediaUrl(media.url))
    .filter(Boolean);

  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": url,
    url,
    name: listing.title,
    ...(listing.description && { description: listing.description }),
    ...(images.length > 0 && { image: images }),
    category: listing.category_name,
    offers: {
      "@type": "Offer",
      url,
      price: listing.price.amount,
      priceCurrency: listing.price.currency,
      availability: unavailable
        ? "https://schema.org/OutOfStock"
        : (AVAILABILITY[listing.status as keyof typeof AVAILABILITY] ?? "https://schema.org/InStock"),
      itemCondition: condition
        ? (CONDITION[condition] ?? "https://schema.org/UsedCondition")
        : undefined,
      seller: {
        "@type": listing.seller.type === "store" ? "Organization" : "Person",
        ...(listing.seller.name && { name: listing.seller.name }),
        ...(sellerReviews &&
          sellerReviews.count > 0 &&
          sellerReviews.average !== null && {
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: sellerReviews.average,
              reviewCount: sellerReviews.count,
            },
          }),
      },
      ...(listing.city && {
        availableAtOrFrom: {
          "@type": "Place",
          address: {
            "@type": "PostalAddress",
            addressLocality: listing.city.name,
            addressCountry: listing.country,
          },
        },
      }),
    },
  };

  return (
    <script
      type="application/ld+json"
      // "<" escaped so text from the seller can't close the script tag
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
