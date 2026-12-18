// Mock stores for the home page's map and list. Replace with the stores API.

type MapStore = {
  /** Unique per branch; a store can have several on the map */
  id: string;
  /** Store page: /store/{slug} */
  slug: string;
  name: string;
  logo: string;
  initials: string;
  /** Key in the Cities messages */
  city: string;
  lat: number;
  lng: number;
  rating: number;
  reviews: number;
  /** Distance from the city centre, in km */
  distance: number;
  open: boolean;
};

// Map centre when the user's location is unknown: the country's main city
export const DEFAULT_CENTER: [number, number] = [25.27, 55.34];
export const DEFAULT_ZOOM = 11;

export const mapStores: MapStore[] = [
  {
    id: "premium-timepieces",
    slug: "premium-timepieces",
    name: "Premium Timepieces",
    logo: "/logos/premium-timepieces.webp",
    initials: "PT",
    city: "dubai",
    lat: 25.1972,
    lng: 55.2744,
    rating: 4.6,
    reviews: 198,
    distance: 0.9,
    open: true,
  },
  {
    id: "horological-house",
    slug: "horological-house",
    name: "Horological House",
    logo: "/logos/horological-house.webp",
    initials: "HH",
    city: "dubai",
    lat: 25.2121,
    lng: 55.2797,
    rating: 4.9,
    reviews: 421,
    distance: 1.5,
    open: true,
  },
  {
    id: "pearl-gem-gallery",
    slug: "pearl-gem-gallery",
    name: "Pearl & Gem Gallery",
    logo: "/logos/pearl-gem-gallery.webp",
    initials: "PG",
    city: "dubai",
    lat: 25.2612,
    lng: 55.2958,
    rating: 4.4,
    reviews: 53,
    distance: 6,
    open: true,
  },
  {
    id: "al-faris-deira",
    slug: "al-faris-jewellers",
    name: "Al Faris Jewellers",
    logo: "/logos/al-faris-jewellers.webp",
    initials: "AF",
    city: "dubai",
    lat: 25.2697,
    lng: 55.2972,
    rating: 4.8,
    reviews: 312,
    distance: 8.2,
    open: true,
  },
  {
    id: "al-faris-sharjah",
    slug: "al-faris-jewellers",
    name: "Al Faris Jewellers",
    logo: "/logos/al-faris-jewellers.webp",
    initials: "AF",
    city: "sharjah",
    lat: 25.3285,
    lng: 55.3921,
    rating: 4.8,
    reviews: 312,
    distance: 22,
    open: true,
  },
  {
    id: "gulf-bullion",
    slug: "gulf-bullion",
    name: "Gulf Bullion Co.",
    logo: "/logos/gulf-bullion.webp",
    initials: "GB",
    city: "ajman",
    lat: 25.4085,
    lng: 55.4435,
    rating: 4.5,
    reviews: 89,
    distance: 31,
    open: false,
  },
];
