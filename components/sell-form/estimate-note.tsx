"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";

import { hintClass } from "@/components/listing-form/styles";
import Appear from "@/components/motion/appear";
import { EASE } from "@/components/motion/reveal";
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

  return (
    <Appear show={!!estimate?.estimate} className="pt-5">
      {estimate?.estimate && (
        <section aria-live="polite" className="rounded-xl border border-[#dbe7e1] bg-[#f4f8f6] p-4">
          <h3 className="mb-1 text-sm font-semibold text-[#4A4840]">{t("title")}</h3>
          {/* A new value fades in over the old one */}
          <motion.p
            key={estimate.estimate.formatted}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="text-2xl font-bold text-[#0F4A31]"
            dir="ltr"
          >
            {estimate.estimate.formatted}
          </motion.p>
          {estimate.note && <p className={`${hintClass} mt-2`}>{estimate.note}</p>}
        </section>
      )}
    </Appear>
  );
}
