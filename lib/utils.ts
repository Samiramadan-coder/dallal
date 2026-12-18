import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Direction of a % change as it will be displayed (rounded to 2 decimals),
 * so a value that renders as "0.00%" is neutral, not up or down.
 */
export function changeTrend(change: number): "up" | "down" | "flat" {
  const rounded = Number(change.toFixed(2));
  if (rounded > 0) return "up";
  if (rounded < 0) return "down";
  return "flat";
}
