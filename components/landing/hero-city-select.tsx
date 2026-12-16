"use client";

import { Select } from "@/components/ui/select";
import { CITY_COOKIE } from "@/lib/home/city-cookie";

// The hero's city picker, remembering the choice for the next visit
export default function HeroCitySelect({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Select
      name="city_id"
      onValueChange={(city) => {
        document.cookie = `${CITY_COOKIE}=${encodeURIComponent(city)}; path=/; max-age=2592000; samesite=lax`;
      }}
    >
      {children}
    </Select>
  );
}
