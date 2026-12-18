// "500 – 2,000", open ends included
export const formatRange = (min: number | null, max: number | null) =>
  `${min?.toLocaleString("en-US") ?? "0"} – ${max?.toLocaleString("en-US") ?? "∞"}`;
