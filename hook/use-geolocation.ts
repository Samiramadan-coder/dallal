"use client";

import { useState } from "react";

import {
  LOCATION_COOKIE,
  locationCookie,
  parseLocation,
} from "@/lib/location-cookie";

function hasLocation() {
  const found = document.cookie
    .split("; ")
    .find((part) => part.startsWith(`${LOCATION_COOKIE}=`));
  return !!parseLocation(found?.split("=")[1]);
}

// Asks the browser for the visitor's location only when a feature needs it.
// `request` resolves to false when it's refused or unavailable
export function useGeolocation() {
  const [isLocating, setLocating] = useState(false);

  const request = () =>
    new Promise<boolean>((resolve) => {
      if (!("geolocation" in navigator)) return resolve(false);
      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          document.cookie = locationCookie({
            lat: coords.latitude,
            lng: coords.longitude,
          });
          setLocating(false);
          resolve(true);
        },
        () => {
          setLocating(false);
          resolve(false);
        },
        { timeout: 10_000, maximumAge: 600_000 },
      );
    });

  return { request, hasLocation, isLocating };
}
