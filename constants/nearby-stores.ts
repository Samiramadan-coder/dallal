// Mock stores for the /nearby-stores map. Replace with the stores API
// (filtered server-side by the URL params) once it's available.

export type StorePreviewItem = {
  image: string;
  /** Mock amount in dirhams (render with <Price mock />) */
  price: number;
  status?: "sold" | "reserved";
};

export type MapStore = {
  /** Unique per branch; a store can have several on the map */
  id: string;
  /** Store page: /store/{slug} */
  slug: string;
  name: string;
  logo: string;
  initials: string;
  area: string;
  /** Key in the Cities messages */
  city: string;
  lat: number;
  lng: number;
  rating: number;
  reviews: number;
  /** Distance from the city centre, in km */
  distance: number;
  open: boolean;
  /** Hour (0–23) the store closes today */
  closesAt: number;
  replyMinutes: number;
  /** Percent of accepted offers the store honoured */
  offersKept: number;
  /** The store's gold buy rates, mock dirhams per gram */
  rates: { karat: string; price: number }[];
  listings: number;
  preview: StorePreviewItem[];
  phone: string;
  whatsapp?: string;
};

/** "10 PM" / "١٠ م" for an hour of the day */
export function formatHour(hour: number, locale: string) {
  const date = new Date(2000, 0, 1, hour);
  return new Intl.DateTimeFormat(locale, { hour: "numeric" }).format(date);
}

// Map centre when the user's location is unknown: the country's main city
export const DEFAULT_CENTER: [number, number] = [25.27, 55.34];
export const DEFAULT_ZOOM = 11;

const rates = [
  { karat: "24K", price: 595 },
  { karat: "22K", price: 550 },
  { karat: "21K", price: 525 },
];

const alFarisPreview: StorePreviewItem[] = [
  { image: "/listing-set-1.webp", price: 19580 },
  { image: "/listing-bracelet.webp", price: 14800, status: "sold" },
  { image: "/listing-set-7.webp", price: 46125, status: "reserved" },
];

export const mapStores: MapStore[] = [
  {
    id: "premium-timepieces",
    slug: "premium-timepieces",
    name: "Premium Timepieces",
    logo: "/logos/premium-timepieces.webp",
    initials: "PT",
    area: "Downtown Dubai",
    city: "dubai",
    lat: 25.1972,
    lng: 55.2744,
    rating: 4.6,
    reviews: 198,
    distance: 0.9,
    open: true,
    closesAt: 13,
    replyMinutes: 18,
    offersKept: 92,
    rates,
    listings: 3,
    preview: [
      { image: "/listing-set-4.webp", price: 95000 },
      { image: "/listing-watch.webp", price: 14500 },
      { image: "/listing-set-9.webp", price: 13200 },
    ],
    phone: "+97140000001",
  },
  {
    id: "horological-house",
    slug: "horological-house",
    name: "Horological House",
    logo: "/logos/horological-house.webp",
    initials: "HH",
    area: "DIFC",
    city: "dubai",
    lat: 25.2121,
    lng: 55.2797,
    rating: 4.9,
    reviews: 421,
    distance: 1.5,
    open: true,
    closesAt: 22,
    replyMinutes: 30,
    offersKept: 96,
    rates,
    listings: 2,
    preview: [
      { image: "/listing-set-9.webp", price: 220000, status: "reserved" },
      { image: "/listing-set-4.webp", price: 185000 },
    ],
    phone: "+97140000002",
  },
  {
    id: "pearl-gem-gallery",
    slug: "pearl-gem-gallery",
    name: "Pearl & Gem Gallery",
    logo: "/logos/pearl-gem-gallery.webp",
    initials: "PG",
    area: "Meena Bazaar",
    city: "dubai",
    lat: 25.2612,
    lng: 55.2958,
    rating: 4.4,
    reviews: 53,
    distance: 6,
    open: true,
    closesAt: 22,
    replyMinutes: 45,
    offersKept: 89,
    rates,
    listings: 2,
    preview: [
      { image: "/listing-necklace.webp", price: 12500 },
      { image: "/listing-set-1.webp", price: 9800, status: "reserved" },
    ],
    phone: "+97140000003",
  },
  {
    id: "al-faris-deira",
    slug: "al-faris-jewellers",
    name: "Al Faris Jewellers",
    logo: "/logos/al-faris-jewellers.webp",
    initials: "AF",
    area: "Gold Souk, Deira",
    city: "dubai",
    lat: 25.2697,
    lng: 55.2972,
    rating: 4.8,
    reviews: 312,
    distance: 8.2,
    open: true,
    closesAt: 13,
    replyMinutes: 12,
    offersKept: 97,
    rates,
    listings: 7,
    preview: alFarisPreview,
    phone: "+97140000004",
    whatsapp: "97150000004",
  },
  {
    id: "al-faris-sharjah",
    slug: "al-faris-jewellers",
    name: "Al Faris Jewellers",
    logo: "/logos/al-faris-jewellers.webp",
    initials: "AF",
    area: "Sharjah Gold Centre",
    city: "sharjah",
    lat: 25.3285,
    lng: 55.3921,
    rating: 4.8,
    reviews: 312,
    distance: 22,
    open: true,
    closesAt: 13,
    replyMinutes: 12,
    offersKept: 97,
    rates,
    listings: 7,
    preview: alFarisPreview,
    phone: "+97160000005",
    whatsapp: "97150000004",
  },
  {
    id: "gulf-bullion",
    slug: "gulf-bullion",
    name: "Gulf Bullion Co.",
    logo: "/logos/gulf-bullion.webp",
    initials: "GB",
    area: "Ajman Gold Souk",
    city: "ajman",
    lat: 25.4085,
    lng: 55.4435,
    rating: 4.5,
    reviews: 89,
    distance: 31,
    open: false,
    closesAt: 21,
    replyMinutes: 25,
    offersKept: 94,
    rates,
    listings: 3,
    preview: [
      { image: "/listing-coin.webp", price: 54200 },
      { image: "/listing-ring.webp", price: 3150 },
      { image: "/listing-earrings.webp", price: 4200 },
    ],
    phone: "+97160000006",
    whatsapp: "97150000006",
  },
];
