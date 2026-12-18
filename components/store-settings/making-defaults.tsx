"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Plus, Trash2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useMetalRates } from "@/hook/use-metal-rates";
import { deleteMakingDefault, saveMakingDefaults } from "@/lib/my-store-actions";
import SettingsCard from "@/components/account/settings/settings-card";
import { controlClass, labelClass } from "@/components/account/profile/styles";
import type { FieldErrors } from "@/lib/api/errors";
import type { MakingDefault } from "@/types/my-store";
import { useStoreAction } from "./use-store-action";
import OptionSelect from "./option-select";

type Category = { key: string; name: string; types: { key: string; name: string }[] };

// The store's usual making charge per gram, by category (and optionally
// type and karat). Saving one with the same category, type and karat
// updates it; the most specific one prefills a new listing
export default function MakingDefaults({
  defaults,
  categories,
  currency,
}: {
  defaults: MakingDefault[];
  categories: Category[];
  currency: string;
}) {
  const t = useTranslations("Dashboard.storeSettings.making");
  const handle = useStoreAction();
  const karats = useMetalRates().gold;
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [draft, setDraft] = useState({ category: categories[0]?.key ?? "", type: "", karat: "", amount: "" });
  const category = categories.find((c) => c.key === draft.category);

  const nameOf = (d: MakingDefault) => {
    const c = categories.find((c) => c.key === d.category);
    const type = d.type && c?.types.find((x) => x.key === d.type)?.name;
    return [c?.name ?? d.category, type].filter(Boolean).join(" · ");
  };
  const karatOf = (karat: string | null) =>
    karat ? (karats.find((k) => k.karat === karat)?.label ?? karat) : t("anyKarat");

  function add() {
    startTransition(async () => {
      const result = await saveMakingDefaults([
        {
          category: draft.category,
          ...(draft.type && { type: draft.type }),
          ...(draft.karat && { karat: draft.karat }),
          amount: Number(draft.amount),
        },
      ]);
      if (handle(result, setErrors)) {
        setErrors({});
        setDraft((d) => ({ ...d, amount: "" }));
      }
    });
  }

  return (
    <SettingsCard title={t("title")} description={t("description", { currency })}>
      {defaults.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <ul className="divide-y divide-[#efe8db] rounded-xl border border-[#efe8db]">
          {defaults.map((d) => (
            <li key={d.id} className="flex items-center gap-3 px-4 py-3 text-sm">
              <span className="min-w-0 flex-1 font-semibold">{nameOf(d)}</span>
              <span className="text-muted-foreground">{karatOf(d.karat)}</span>
              <span className="w-28 text-end font-semibold tabular-nums">{d.amount.formatted}</span>
              <button
                type="button"
                aria-label={t("delete", { name: nameOf(d) })}
                disabled={pending}
                onClick={() => startTransition(async () => void handle(await deleteMakingDefault(d.id)))}
                className="rounded-full p-1.5 text-muted-foreground hover:bg-black/5 hover:text-[#B3261E]"
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 grid items-end gap-3 sm:grid-cols-[1fr_1fr_1fr_8rem_auto]">
        <div>
          <label htmlFor="making-category" className={labelClass}>{t("category")}</label>
          <OptionSelect id="making-category" value={draft.category}
            onChange={(category) => setDraft({ ...draft, category, type: "" })}
            options={categories.map((c) => ({ value: c.key, label: c.name }))} />
        </div>
        <div>
          <label htmlFor="making-type" className={labelClass}>{t("type")}</label>
          <OptionSelect id="making-type" value={draft.type} onChange={(type) => setDraft({ ...draft, type })}
            options={[
              { value: "", label: t("anyType") },
              ...(category?.types.map((x) => ({ value: x.key, label: x.name })) ?? []),
            ]} />
        </div>
        <div>
          <label htmlFor="making-karat" className={labelClass}>{t("karat")}</label>
          <OptionSelect id="making-karat" value={draft.karat} onChange={(karat) => setDraft({ ...draft, karat })}
            options={[{ value: "", label: t("anyKarat") }, ...karats.map((k) => ({ value: k.karat, label: k.label }))]} />
        </div>
        <div>
          <label htmlFor="making-amount" className={labelClass}>{t("amount")}</label>
          <Input id="making-amount" type="number" inputMode="decimal" min={0} step="0.5" value={draft.amount}
            aria-invalid={errors["defaults.0.amount"] ? true : undefined}
            onChange={(e) => setDraft({ ...draft, amount: e.target.value })} className={controlClass} />
        </div>
        <button
          type="button"
          onClick={add}
          disabled={pending || !draft.category || draft.amount === ""}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#1B6B4A] px-4 text-sm font-semibold text-white hover:bg-[#165a3e] disabled:opacity-50"
        >
          {pending ? <Spinner /> : <Plus className="size-4" />}
          {t("add")}
        </button>
      </div>
      {Object.values(errors)[0] && (
        <p role="alert" className="mt-2 text-[13px] text-[#B3261E]">{Object.values(errors)[0]}</p>
      )}
    </SettingsCard>
  );
}
