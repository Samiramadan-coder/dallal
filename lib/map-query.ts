// Which area the stores map shows: the API query for it, and where the map
// opens. Usable on the server and in the browser

import type { QueryParams } from "@/lib/api/client";
import type { inferParserType } from "nuqs/server";
import type { nearbyParsers } from "@/lib/nearby-stores-params";
import type { City } from "@/types/global";

type Params = inferParserType<typeof nearbyParsers>;
type Point = { lat: number; lng: number };

// [minLng, minLat, maxLng, maxLat]
export type Bounds = [number, number, number, number];
export type MapView = (Point & { zoom: number }) | { bounds: Bounds };

// Farther than this from every city = the visitor isn't in the browse country
const OUTSIDE_KM = 300;

const radiusZoom = { "1": 15, "5": 13, "10": 12 } as const;

function kmBetween(a: Point, b: Point) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) *
      Math.cos(b.lat * rad) *
      Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

function parseBounds(value: string): Bounds | null {
  const parts = value.split(",").map((part) => (part ? Number(part) : NaN));
  return parts.length === 4 && parts.every(Number.isFinite)
    ? (parts as Bounds)
    : null;
}

export function getMapArea({
  params,
  country,
  cities,
  location,
  rememberedCity,
}: {
  params: Params;
  country: string;
  cities: City[];
  location: Point | null;
  rememberedCity: string | undefined;
}) {
  const picked = cities.find((c) => c.id === params.city);
  const nearest =
    location &&
    cities.reduce<City | null>(
      (best, city) =>
        !best || kmBetween(location, city) < kmBetween(location, best)
          ? city
          : best,
      null,
    );
  const outside =
    !!location && !!nearest && kmBetween(location, nearest) > OUTSIDE_KM;
  const user = outside ? null : location;

  // The picked city, else the one the visitor is in, else the remembered one
  const city =
    picked ??
    (user ? nearest : cities.find((c) => String(c.id) === rememberedCity)) ??
    cities[0] ??
    null;
  // Where the map opens and distances are measured from
  const centre: Point | null = picked ?? user ?? city;

  const query: QueryParams = {
    country: country.toUpperCase(),
    category: params.category || undefined,
    open_now: params.open ? 1 : undefined,
    rating_min: params.rating ? 4 : undefined,
    buys_gold: params.buysGold ? 1 : undefined,
    delivers: params.delivers ? 1 : undefined,
    lat: user?.lat,
    lng: user?.lng,
  };

  let view: MapView | null = null;
  const bounds = parseBounds(params.bbox);
  if (bounds) {
    query.bbox = bounds.join(",");
    view = { bounds };
  } else if (params.distance !== "city" && centre) {
    query.lat = centre.lat;
    query.lng = centre.lng;
    query.radius = params.distance;
    view = { lat: centre.lat, lng: centre.lng, zoom: radiusZoom[params.distance] };
  } else {
    // city_id filters even when a lat/lng is sent for the distances
    query.city_id = city?.id;
    if (centre) {
      const zoom = centre === user ? 12 : 11;
      view = { lat: centre.lat, lng: centre.lng, zoom };
    }
  }

  return {
    query,
    view,
    city,
    // The city was picked, so it wins over the location
    picked: !!picked,
    // Whether the API's distances are from the visitor
    fromUser: !!user && query.lat === user.lat && query.lng === user.lng,
    outside,
  };
}
