"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import {
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
  type MapStore,
} from "@/constants/nearby-stores";

// What a marker needs: map stores, or a store page's branches
export type MapPin = Pick<MapStore, "id" | "lat" | "lng" | "initials" | "name">;

// Markers closer than this (in screen pixels) merge into one cluster
const CLUSTER_RADIUS = 48;

const markerBase =
  "display:flex;align-items:center;justify-content:center;border-radius:9999px;background:#1B6B4A;color:#E8D5A0;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,.25);border:2px solid";

function storeIcon(label: string, selected: boolean) {
  return L.divIcon({
    className: "",
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    html: `<div style="${markerBase} ${selected ? "#D4AF37" : "#fff"};width:36px;height:36px;font-size:12px;${selected ? "transform:scale(1.15)" : ""}">${label}</div>`,
  });
}

function clusterIcon(count: number) {
  return L.divIcon({
    className: "",
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    html: `<div style="${markerBase} #D4AF37;width:40px;height:40px;font-size:14px">${count}</div>`,
  });
}

// Greedy pixel-distance clustering at the map's current zoom
function cluster(map: L.Map, stores: MapPin[]) {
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

export default function StoresMap({
  stores,
  selectedId,
  onSelect,
  zoomInLabel,
  zoomOutLabel,
  fit = false,
  numbered = false,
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
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  // Latest props for the Leaflet event handlers
  const latest = useRef({ stores, selectedId, onSelect });

  useEffect(() => {
    const map = L.map(containerRef.current!, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: false,
      scrollWheelZoom: false,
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

    if (fit && stores.length > 0) {
      map.fitBounds(
        L.latLngBounds(stores.map((s) => [s.lat, s.lng])).pad(0.3),
        { maxZoom: 14 },
      );
    }

    const layer = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = layer;

    const render = () => draw();
    map.on("zoomend", render);
    render();

    return () => {
      map.off("zoomend", render);
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
    // The map is created once; labels and the first view don't change while
    // it's mounted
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
          icon: storeIcon(
            numbered ? String(stores.indexOf(store) + 1) : store.initials,
            store.id === selectedId,
          ),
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
            map.fitBounds(bounds.pad(0.5), { maxZoom: map.getZoom() + 3 }),
          )
          .addTo(layer);
      }
    }
  }

  // Redraw when the stores or the selection change
  useEffect(() => {
    latest.current = { stores, selectedId, onSelect };
    draw();
  });

  return <div ref={containerRef} className="size-full" />;
}
