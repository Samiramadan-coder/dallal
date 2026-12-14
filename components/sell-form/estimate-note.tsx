"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { hintClass } from "@/components/listing-form/styles";
import { toDraftInput } from "@/lib/listing-form/values";
import { estimateSellRequest } from "@/lib/sell-request-actions";
import { GOLD_ESTIMATE_CATEGORIES, type SellFormValues } from "@/lib/sell-form/fields";
import type { CatalogField } from "@/types/catalog";
import type { SellEstimate } from "@/types/sell-request";

// Wait for the typing to settle before asking the API
const DELAY = 600;

// Today's gold value of the piece, as the API estimates it, while the
// details are filled in. Nothing shows until there is a value
export default function EstimateNote({ fields, values }: { fields: CatalogField[]; values: SellFormValues }) {
  const t = useTranslations("Sell.form.details.estimate");
  const category = values.category;
  const enabled = GOLD_ESTIMATE_CATEGORIES.has(category);
  // Hidden and empty fields left out, as sending does
  const body = enabled ? JSON.stringify(toDraftInput(values, fields, "live").attributes) : null;
  const [answer, setAnswer] = useState<{ body: string; data: SellEstimate } | null>(null);

  useEffect(() => {
    if (!body) return;
    let active = true;
    const timer = setTimeout(() => {
      estimateSellRequest(category, JSON.parse(body)).then((result) => {
        // Missing weight or karat fails validation: show nothing then
        if (active) setAnswer(result.ok ? { body, data: result.data } : null);
      });
    }, DELAY);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [category, body]);

  // The answer must be for what the form holds now
  const estimate = answer && answer.body === body ? answer.data : null;
  if (!estimate?.estimate) return null;

  return (
    <section aria-live="polite" className="mt-5 rounded-xl border border-[#dbe7e1] bg-[#f4f8f6] p-4">
      <h3 className="mb-1 text-sm font-semibold text-[#4A4840]">{t("title")}</h3>
      <p className="text-2xl font-bold text-[#0F4A31]" dir="ltr">
        {estimate.estimate.formatted}
      </p>
      {estimate.note && <p className={`${hintClass} mt-2`}>{estimate.note}</p>}
    </section>
  );
}
