"use client";

import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

const STARS = [1, 2, 3, 4, 5];

// 1–5 stars as a radio group: native radios give arrow keys and screen
// readers for free, the stars are only their look
export default function StarRating({
  name,
  label,
  value,
  onChange,
  disabled,
}: {
  name: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset className="flex flex-wrap items-center justify-between gap-2" disabled={disabled}>
      <legend className="float-start text-sm text-foreground">{label}</legend>
      <div className="flex gap-1" dir="ltr">
        {STARS.map((star) => (
          <label key={star} className="cursor-pointer rounded has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#1B6B4A]/40">
            <input
              type="radio"
              name={name}
              value={star}
              checked={value === star}
              onChange={() => onChange(star)}
              className="sr-only"
              aria-label={String(star)}
            />
            <Star
              aria-hidden
              className={cn("size-6 transition-colors", star <= value ? "fill-primary text-primary" : "text-[#D8D2C2]")}
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
