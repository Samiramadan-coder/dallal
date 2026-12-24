"use client";

import { useEffect, useRef, useState } from "react";
import { LocateFixed, Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Spinner } from "@/components/ui/spinner";

// A small dependency-free slippy map: raster tiles under a fixed pin. The
// user drags the map until the pin sits on the shop. Tiles are OpenStreetMap's
// unless NEXT_PUBLIC_MAP_TILES_URL ({z}/{x}/{y}) points elsewhere
const TILES_URL =
  // An empty value (e.g. a blank line in .env) counts as unset
  process.env.NEXT_PUBLIC_MAP_TILES_URL ||
  "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

const TILE = 256;
const MIN_ZOOM = 3;
const MAX_ZOOM = 19;
const HEIGHT = 256;
// Arrow keys move the map by this many pixels
const KEY_STEP = 64;

type LatLng = { lat: number; lng: number };

function worldSize(zoom: number) {
  return TILE * 2 ** zoom;
}

// Web Mercator: degrees → world pixels at a zoom, and back
function project({ lat, lng }: LatLng, zoom: number) {
  const size = worldSize(zoom);
  const sin = Math.min(Math.max(Math.sin((lat * Math.PI) / 180), -0.9999), 0.9999);
  return {
    x: ((lng + 180) / 360) * size,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size,
  };
}

function unproject(x: number, y: number, zoom: number): LatLng {
  const size = worldSize(zoom);
  const lng = (x / size) * 360 - 180;
  const n = Math.PI * (1 - (2 * y) / size);
  const lat = (Math.atan(Math.sinh(n)) * 180) / Math.PI;
  // Wrapped, and rounded to ~1 m like the API's examples
  const wrapped = ((((lng + 180) % 360) + 360) % 360) - 180;
  return { lat: Number(lat.toFixed(6)), lng: Number(wrapped.toFixed(6)) };
}

function tileUrl(x: number, y: number, z: number) {
  return TILES_URL.replace("{z}", String(z))
    .replace("{x}", String(x))
    .replace("{y}", String(y))
    .replace("{s}", "a");
}

export default function LocationMap({
  value,
  fallback,
  onChange,
}: {
  // The placed pin; null until the user moves the map
  value: LatLng | null;
  // Where the map opens without a pin (the store's city)
  fallback: LatLng;
  onChange: (value: LatLng) => void;
}) {
  const t = useTranslations("StoreOpen.location");
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [zoom, setZoom] = useState(value ? 17 : 13);
  // World pixel of the map's centre (= the pin) at the current zoom
  const [center, setCenter] = useState(() => project(value ?? fallback, zoom));
  const drag = useRef<{ x: number; y: number; start: { x: number; y: number } } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState(false);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function commit(next: { x: number; y: number }, atZoom = zoom) {
    setCenter(next);
    onChange(unproject(next.x, next.y, atZoom));
  }

  function zoomTo(next: number) {
    const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next));
    if (clamped === zoom) return;
    const scale = 2 ** (clamped - zoom);
    setZoom(clamped);
    setCenter({ x: center.x * scale, y: center.y * scale });
  }

  function locate() {
    if (!("geolocation" in navigator)) {
      setLocateError(true);
      return;
    }
    setLocating(true);
    setLocateError(false);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        const nextZoom = 17;
        setZoom(nextZoom);
        commit(
          project({ lat: coords.latitude, lng: coords.longitude }, nextZoom),
          nextZoom,
        );
      },
      () => {
        setLocating(false);
        setLocateError(true);
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  // The tiles covering the visible area
  const tiles: { key: string; src: string; left: number; top: number }[] = [];
  if (width > 0) {
    const count = 2 ** zoom;
    const left = center.x - width / 2;
    const top = center.y - HEIGHT / 2;
    for (let ty = Math.floor(top / TILE); ty <= Math.floor((top + HEIGHT) / TILE); ty++) {
      if (ty < 0 || ty >= count) continue;
      for (let tx = Math.floor(left / TILE); tx <= Math.floor((left + width) / TILE); tx++) {
        const wrappedX = ((tx % count) + count) % count;
        tiles.push({
          key: `${zoom}/${tx}/${ty}`,
          src: tileUrl(wrappedX, ty, zoom),
          left: tx * TILE - left,
          top: ty * TILE - top,
        });
      }
    }
  }

  const controlButton =
    "flex size-8 cursor-pointer items-center justify-center bg-white text-[#1A1A14] hover:bg-[#f4f4f0] disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div>
      <div
        ref={containerRef}
        // Map maths is physical: keep it left-to-right in Arabic too
        dir="ltr"
        role="application"
        aria-label={t("map")}
        aria-describedby="store-map-hint"
        tabIndex={0}
        className="relative touch-none select-none overflow-hidden rounded-xl border border-[#e8e2d6] bg-[#f2efe6] outline-none focus-visible:ring-2 focus-visible:ring-[#1B6B4A]/40"
        style={{ height: HEIGHT, cursor: dragging ? "grabbing" : "grab" }}
        onPointerDown={(event) => {
          if ((event.target as HTMLElement).closest("button,a")) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, y: event.clientY, start: center };
          setDragging(true);
        }}
        onPointerMove={(event) => {
          const current = drag.current;
          if (!current) return;
          setCenter({
            x: current.start.x - (event.clientX - current.x),
            y: current.start.y - (event.clientY - current.y),
          });
        }}
        onPointerUp={() => {
          if (!drag.current) return;
          drag.current = null;
          setDragging(false);
          commit(center);
        }}
        onPointerCancel={() => {
          drag.current = null;
          setDragging(false);
        }}
        onKeyDown={(event) => {
          const moves: Record<string, [number, number]> = {
            ArrowLeft: [-KEY_STEP, 0],
            ArrowRight: [KEY_STEP, 0],
            ArrowUp: [0, -KEY_STEP],
            ArrowDown: [0, KEY_STEP],
          };
          if (event.key === "+" || event.key === "=") zoomTo(zoom + 1);
          else if (event.key === "-") zoomTo(zoom - 1);
          else if (moves[event.key]) {
            const [dx, dy] = moves[event.key];
            commit({ x: center.x + dx, y: center.y + dy });
          } else return;
          event.preventDefault();
        }}
      >
        {tiles.map((tile) => (
          // Map tiles: plain images, next/image would only add overhead
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={tile.key}
            src={tile.src}
            alt=""
            draggable={false}
            className="pointer-events-none absolute max-w-none"
            style={{ left: tile.left, top: tile.top, width: TILE, height: TILE }}
          />
        ))}

        {/* The pin: its tip marks the centre */}
        <svg
          viewBox="0 0 32 42"
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-10.5 w-8 -translate-x-1/2 -translate-y-full drop-shadow-md"
        >
          <path
            d="M16 1C7.7 1 1 7.6 1 15.8 1 27 16 41 16 41s15-14 15-25.2C31 7.6 24.3 1 16 1Z"
            fill="#1B6B4A"
            stroke="#C9A24D"
            strokeWidth="2"
          />
          <circle cx="16" cy="15.5" r="5" fill="#fff" />
        </svg>

        <div className="absolute left-2 top-2 flex flex-col overflow-hidden rounded-md border border-[#d9d3c4] shadow-sm">
          <button
            type="button"
            aria-label={t("zoomIn")}
            className={controlButton}
            disabled={zoom >= MAX_ZOOM}
            onClick={() => zoomTo(zoom + 1)}
          >
            <Plus className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            aria-label={t("zoomOut")}
            className={`${controlButton} border-t border-[#d9d3c4]`}
            disabled={zoom <= MIN_ZOOM}
            onClick={() => zoomTo(zoom - 1)}
          >
            <Minus className="size-4" aria-hidden />
          </button>
        </div>

        <button
          type="button"
          onClick={locate}
          disabled={locating}
          className="absolute right-2 top-2 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[#d9d3c4] bg-white px-2.5 text-xs font-semibold text-[#1A1A14] shadow-sm hover:bg-[#f4f4f0] disabled:opacity-60"
        >
          {locating ? (
            <Spinner className="size-3.5" />
          ) : (
            <LocateFixed className="size-3.5" aria-hidden />
          )}
          {t("useMyLocation")}
        </button>

        <p className="absolute bottom-0 right-0 bg-white/80 px-1.5 py-0.5 text-[10px] text-[#4A4840]">
          ©{" "}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            OpenStreetMap
          </a>
        </p>
      </div>

      <p id="store-map-hint" className="mt-2 text-xs text-[#8A8678]">
        {locateError ? t("locationFailed") : t("mapHint")}
      </p>
    </div>
  );
}
