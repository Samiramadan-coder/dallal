import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

const STARS = [1, 2, 3, 4, 5];

// A 1–5 rating shown as stars, rounded. Only a picture: say the rating in
// text next to it
export default function Stars({
  value,
  className,
  starClassName = "size-3.5",
}: {
  value: number;
  className?: string;
  starClassName?: string;
}) {
  return (
    <span className={cn("inline-flex gap-0.5", className)} aria-hidden>
      {STARS.map((star) => (
        <Star
          key={star}
          className={cn(starClassName, star <= Math.round(value) ? "fill-primary text-primary" : "text-[#D8D2C2]")}
        />
      ))}
    </span>
  );
}
