// The Leaflet markers of the stores map. Built as elements, not HTML strings:
// names and logo URLs come from the API

import L from "leaflet";

const GOLD = "#D4AF37";

function circle(size: number, border: string) {
  const el = document.createElement("div");
  el.style.cssText = `display:flex;align-items:center;justify-content:center;overflow:hidden;width:${size}px;height:${size}px;border-radius:9999px;background:#1B6B4A;color:#E8D5A0;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,.25);border:${border}`;
  return el;
}

function divIcon(el: HTMLElement, size: number) {
  return L.divIcon({
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: el,
  });
}

// VIP pins are bigger, with a gold ring
export function storeIcon({
  label,
  logo,
  vip,
  selected,
}: {
  label: string;
  logo?: string | null;
  vip?: boolean;
  selected: boolean;
}) {
  const size = vip ? 46 : 36;
  const border = vip
    ? `3px solid ${GOLD}`
    : `2px solid ${selected ? GOLD : "#fff"}`;
  const el = circle(size, border);
  el.style.fontSize = "12px";
  if (selected) el.style.transform = "scale(1.15)";

  if (logo) {
    const img = document.createElement("img");
    img.src = logo;
    img.alt = "";
    img.style.cssText = "width:100%;height:100%;object-fit:cover;background:#fff";
    img.onerror = () => img.replaceWith(label);
    el.append(img);
  } else {
    el.textContent = label;
  }
  return divIcon(el, size);
}

export function clusterIcon(count: number) {
  const el = circle(40, `2px solid ${GOLD}`);
  el.style.fontSize = "14px";
  el.textContent = String(count);
  return divIcon(el, 40);
}
