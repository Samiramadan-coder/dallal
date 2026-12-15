"use client";

import { useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "@/lib/toast";
import { useRouter } from "@/i18n/navigation";
import { Spinner } from "@/components/ui/spinner";
import { createAlert } from "@/lib/saved-search-actions";
import { useBrowseFilters } from "@/providers/browse-filters";
import type { AlertFrequency } from "@/types/saved";
import { useActiveChips } from "./use-active-chips";

const frequencies: AlertFrequency[] = ["instant", "daily"];

// Mounted only while the dialog is open, so the name starts from the filters
// in use at that moment
export default function SaveSearchForm({ onSaved }: { onSaved: () => void }) {
  const t = useTranslations("Browse");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { filters, activeCategory } = useBrowseFilters();
  const chips = useActiveChips();
  const [pending, startTransition] = useTransition();
  const [frequency, setFrequency] = useState<AlertFrequency>("daily");
  const [name, setName] = useState(() =>
    [
      activeCategory?.name ?? t("saveSearch.allListings"),
      filters.q,
      // The category is already first
      ...chips.filter((c) => c.key !== "category").map((c) => c.label),
    ]
      .filter(Boolean)
      .join(" · ")
      .slice(0, 80),
  );

  const summary = [
    ...(filters.q ? [`“${filters.q}”`] : []),
    ...chips.map((chip) => chip.label),
  ];

  function submit(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await createAlert({
        name,
        query: searchParams.toString(),
        frequency,
      }).catch(() => null);
      const viewAlerts = {
        label: t("saveSearch.viewAlerts"),
        onClick: () => router.push("/account/alerts"),
      };
      if (!result?.ok) {
        if (result?.code === "alerts_limit") {
          toast.error(t("saveSearch.limit"), { action: viewAlerts });
        } else {
          toast.error(result?.message ?? t("saveSearch.error"));
        }
        return;
      }
      toast.success(t("toolbar.searchSaved"), { action: viewAlerts });
      onSaved();
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-xs font-semibold">
        {t("saveSearch.name")}
        <input
          required
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg border border-[rgba(27,107,74,0.2)] bg-white px-3 py-2 text-sm font-normal focus:border-[#1B6B4A] focus:outline-none"
        />
      </label>

      <ul className="flex flex-wrap gap-1.5">
        {(summary.length ? summary : [t("saveSearch.noFilters")]).map(
          (label, i) => (
            <li
              key={i}
              className="rounded-full bg-[rgba(27,107,74,0.07)] px-2.5 py-1 text-xs font-semibold text-[#1B6B4A]"
            >
              {label}
            </li>
          ),
        )}
      </ul>

      <fieldset>
        <legend className="mb-1.5 text-xs font-semibold">
          {t("saveSearch.frequency")}
        </legend>
        {frequencies.map((option) => (
          <label key={option} className="flex items-center gap-2 py-1 text-sm">
            <input
              type="radio"
              name="frequency"
              checked={frequency === option}
              onChange={() => setFrequency(option)}
              className="accent-[#1B6B4A]"
            />
            {t(`saveSearch.${option}`)}
          </label>
        ))}
      </fieldset>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B6B4A] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
      >
        {pending && <Spinner />}
        {t("saveSearch.submit")}
      </button>
    </form>
  );
}
