"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import Appear from "@/components/motion/appear";
import { getCityCoverage } from "@/lib/sell-request-actions";
import { hintClass, noticeClass } from "@/components/listing-form/styles";
import type { CityCoverage } from "@/types/sell-request";
import type { City } from "@/types/global";

// "N stores in {city} buy this", or that the request will reach nearby cities
export default function CoverageNote({ city, category }: { city: City; category: string }) {
  const t = useTranslations("Sell.form.location");
  const [coverage, setCoverage] = useState<CityCoverage | null>(null);

  useEffect(() => {
    let active = true;
    getCityCoverage(city.id, category).then((result) => {
      if (active) setCoverage(result.ok ? result.data : null);
    });
    return () => {
      active = false;
    };
  }, [city.id, category]);

  // Still loading, failed, or the answer is for the previous choice
  const current = coverage && coverage.city.id === city.id && coverage.category === category ? coverage : null;

  return (
    <Appear show={!!current} className="pt-5">
      {current &&
        (current.merchants > 0 ? (
          <p className={hintClass}>{t("stores", { count: current.merchants, city: city.name })}</p>
        ) : (
          <p className={noticeClass}>{t("noStores", { city: city.name })}</p>
        ))}
    </Appear>
  );
}
