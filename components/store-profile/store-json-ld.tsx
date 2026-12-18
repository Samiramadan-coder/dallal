import type { StoreBranch, StorePage, WeekDay } from "@/types/store-page";

const DAY_NAMES: Record<WeekDay, string> = {
  sun: "Sunday",
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
};

function openingHours(branch: StoreBranch) {
  return (Object.keys(branch.hours) as WeekDay[]).flatMap((day) =>
    (branch.hours[day] ?? []).map(([opens, closes]) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${DAY_NAMES[day]}`,
      opens,
      closes,
    })),
  );
}

// schema.org data for search engines: the store, its main shop's address,
// hours and rating. Only for open stores (the page is noindex otherwise)
export default function StoreJsonLd({ store }: { store: StorePage }) {
  const main = store.branches.find((b) => b.is_main) ?? store.branches[0];
  const data = {
    "@context": "https://schema.org",
    "@type": "JewelryStore",
    "@id": store.url,
    url: store.url,
    name: store.name,
    alternateName: Object.values(store.names).filter((n) => n && n !== store.name),
    ...(store.logo_url && { logo: store.logo_url, image: store.logo_url }),
    ...((store.about ?? store.description) && {
      description: store.about ?? store.description,
    }),
    ...(store.founded_year && { foundingDate: String(store.founded_year) }),
    ...(store.brands.length > 0 && {
      brand: store.brands.map((name) => ({ "@type": "Brand", name })),
    }),
    ...(main && {
      address: {
        "@type": "PostalAddress",
        streetAddress: main.address,
        addressLocality: main.city.name,
        addressCountry: store.country,
      },
      geo: { "@type": "GeoCoordinates", latitude: main.lat, longitude: main.lng },
      ...(main.phone && { telephone: main.phone }),
      openingHoursSpecification: openingHours(main),
    }),
    ...(store.reviews.count > 0 &&
      store.reviews.average !== null && {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: store.reviews.average,
          reviewCount: store.reviews.count,
          bestRating: 5,
          worstRating: 1,
        },
      }),
  };

  return (
    <script
      type="application/ld+json"
      // "<" escaped so text from the store can't close the script tag
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
