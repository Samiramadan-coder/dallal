// The stores map's URL params. Read on the server to ask for the matching
// branches; written by the filters in the browser. Usable on both

import {
  createLoader,
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs/server";

export const views = ["map", "list"] as const;
export const distances = ["1", "5", "10", "city"] as const;
export const toggles = ["open", "rating", "buysGold", "delivers"] as const;

// shallow: false = the page renders again on the server, with new branches
const filter = { history: "push", shallow: false } as const;

export const nearbyParsers = {
  view: parseAsStringLiteral(views)
    .withDefault("map")
    .withOptions({ history: "push" }),
  category: parseAsString.withDefault("").withOptions(filter),
  distance: parseAsStringLiteral(distances)
    .withDefault("city")
    .withOptions(filter),
  open: parseAsBoolean.withDefault(false).withOptions(filter),
  rating: parseAsBoolean.withDefault(false).withOptions(filter),
  buysGold: parseAsBoolean.withDefault(false).withOptions(filter),
  delivers: parseAsBoolean.withDefault(false).withOptions(filter),
  // A city picked over the visitor's own location
  city: parseAsInteger.withOptions(filter),
  // Set by "Search this area": minLng,minLat,maxLng,maxLat
  bbox: parseAsString.withDefault("").withOptions(filter),
  // The API has no text search yet
  q: parseAsString.withDefault("").withOptions({ history: "replace" }),
};

export const loadNearbyParams = createLoader(nearbyParsers);
