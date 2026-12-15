"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import { DEFAULT_CENTER, DEFAULT_ZOOM } from "@/constants/nearby-stores";
import type { Bounds, MapView } from "@/lib/map-query";
import { clusterIcon, storeIcon } from "./map-pins";

// What a marker needs: map branches, or a store page's branches
export type MapPin = {
  id: string;
  lat: number;
  lng: number;
  name: string;
  // Shown when there's no logo
  initials: string;
  logo?: string | null;
  vip?: boolean;
};

// Markers closer than this (in screen pixels) merge into one cluster
const CLUSTER_RADIUS = 48;
// From this zoom on, every pin stands alone
const NO_CLUSTER_ZOOM = 18;

// Greedy pixel-distance clustering at the map's current zoom
function cluster(map: L.Map, stores: MapPin[]) {
  if (map.getZoom() >= NO_CLUSTER_ZOOM) return stores.map((s) => [s]);
  const groups: { point: L.Point; stores: MapPin[] }[] = [];
  for (const store of stores) {
    const point = map.latLngToLayerPoint([store.lat, store.lng]);
    const group = groups.find(
      (g) => g.point.distanceTo(point) < CLUSTER_RADIUS,
    );
    if (group) group.stores.push(store);
    else groups.push({ point, stores: [store] });
  }
  return groups.map((g) => g.stores);
}

const toLatLngBounds = ([west, south, east, north]: Bounds) =>
  L.latLngBounds([south, west], [north, east]);

// minLng,minLat,maxLng,maxLat of what's on screen
function toBbox(map: L.Map) {
  const bounds = map.getBounds();
  const clamp = (value: number, max: number) =>
    Math.min(max, Math.max(-max, value)).toFixed(5);
  return [
    clamp(bounds.getWest(), 180),
    clamp(bounds.getSouth(), 90),
    clamp(bounds.getEast(), 180),
    clamp(bounds.getNorth(), 90),
  ].join(",");
}

export default function StoresMap({
  stores,
  selectedId,
  onSelect,
  zoomInLabel,
  zoomOutLabel,
  fit = false,
  numbered = false,
  view,
  onMoveEnd,
  onVisible,
}: {
  stores: MapPin[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  zoomInLabel: string;
  zoomOutLabel: string;
  // Open zoomed to the stores instead of the country's main city
  fit?: boolean;
  // Markers show 1, 2, 3… (the stores' order) instead of their initials
  numbered?: boolean;
  // Where to open; a new centre moves the map there
  view?: MapView | null;
  // After the visitor drags or zooms, with the area now on screen
  onMoveEnd?: (bbox: string) => void;
  // The stores on screen, whenever that changes
  onVisible?: (ids: string[]) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  // True while the map is moved by code, not by the visitor
  const moving = useRef(false);
  // Latest props for the Leaflet event handlers
  const latest = useRef({ stores, selectedId, onSelect, onMoveEnd, onVisible });

  useEffect(() => {
    const map = L.map(containerRef.current!, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: false,
      scrollWheelZoom: false,
      // Motion is the only animation on the site
      zoomAnimation: false,
      fadeAnimation: false,
      markerZoomAnimation: false,
    });
    L.control
      .zoom({ position: "bottomright", zoomInTitle: zoomInLabel, zoomOutTitle: zoomOutLabel })
      .addTo(map);
    // OpenStreetMap tiles are fine for development; production traffic needs
    // a tile provider with a key (OSM tile usage policy)
    L.tileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      },
    ).addTo(map);
    // Scroll-zoom only once the user has clicked into the map
    map.once("focus", () => map.scrollWheelZoom.enable());

    if (view) {
      if ("bounds" in view) map.fitBounds(toLatLngBounds(view.bounds), { animate: false });
      else map.setView([view.lat, view.lng], view.zoom, { animate: false });
    } else if (fit && stores.length > 0) {
      map.fitBounds(
        L.latLngBounds(stores.map((s) => [s.lat, s.lng])).pad(0.3),
        { maxZoom: 14 },
      );
    }

    const layer = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = layer;

    const render = () => {
      draw();
      report();
    };
    const moved = () => {
      if (!moving.current) latest.current.onMoveEnd?.(toBbox(map));
      report();
    };
    map.on("zoomend", draw);
    map.on("moveend", moved);
    render();

    return () => {
      map.off("zoomend", draw);
      map.off("moveend", moved);
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
    // The map is created once; labels don't change while it's mounted
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function draw() {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    const { stores, selectedId, onSelect } = latest.current;

    layer.clearLayers();
    for (const group of cluster(map, stores)) {
      if (group.length === 1) {
        const store = group[0];
        L.marker([store.lat, store.lng], {
          icon: storeIcon({
            label: numbered ? String(stores.indexOf(store) + 1) : store.initials,
            logo: numbered ? null : store.logo,
            vip: store.vip,
            selected: store.id === selectedId,
          }),
          title: store.name,
          keyboard: true,
          zIndexOffset: store.id === selectedId ? 1000 : 0,
        })
          .on("click", () => onSelect(store.id))
          .addTo(layer);
      } else {
        const bounds = L.latLngBounds(group.map((s) => [s.lat, s.lng]));
        L.marker(bounds.getCenter(), {
          icon: clusterIcon(group.length),
          title: group.map((s) => s.name).join(", "),
          keyboard: true,
        })
          .on("click", () =>
            map.fitBounds(bounds.pad(0.5), { maxZoom: map.getZoom() + 3, animate: false }),
          )
          .addTo(layer);
      }
    }
  }

  function report() {
    const map = mapRef.current;
    const { stores, onVisible } = latest.current;
    if (!map || !onVisible) return;
    const bounds = map.getBounds();
    onVisible(
      stores.filter((s) => bounds.contains([s.lat, s.lng])).map((s) => s.id),
    );
  }

  useEffect(() => {
    latest.current = { stores, selectedId, onSelect, onMoveEnd, onVisible };
  });

  // Redraw when the stores or the selection change
  useEffect(() => {
    draw();
    report();
    // draw and report read the latest props from the ref
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stores, selectedId]);

  // Follow a new centre (another city, distance or location). A searched area
  // is already on screen, so bounds don't move the map
  const centre = view && !("bounds" in view) ? view : null;
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !centre) return;
    moving.current = true;
    map.setView([centre.lat, centre.lng], centre.zoom, { animate: false });
    moving.current = false;
    // Only a different place moves the map, not a new object
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [centre?.lat, centre?.lng, centre?.zoom]);

  return <div ref={containerRef} className="size-full" />;
}
