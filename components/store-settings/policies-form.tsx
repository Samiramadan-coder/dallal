"use client";

import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { updateStore } from "@/lib/my-store-actions";
import SettingsCard from "@/components/account/settings/settings-card";
import { labelClass, submitClass } from "@/components/account/profile/styles";
import { POLICY_KEYS, type PolicyKey, type Translations } from "@/types/store-page";
import type { StoreSettings } from "@/types/my-store";
import { useStoreAction } from "./use-store-action";

type Values = Record<PolicyKey, Translations>;

const textareaClass =
  "min-h-20 rounded-xl border-[#dbe7e1] bg-white px-4 py-3 text-sm shadow-none focus-visible:border-[#1B6B4A] focus-visible:ring-[#1B6B4A]/15";

// Exchange, returns, buyback, custom orders, certificates: each in both
// languages. Empty ones are left out (and hidden from the page)
export default function PoliciesForm({ settings }: { settings: StoreSettings }) {
  const t = useTranslations("Dashboard.storeSettings.policies");
  const tCommon = useTranslations("Dashboard.storeSettings");
  const tLabel = useTranslations("StoreProfile.policies");
  const handle = useStoreAction();
  const saved = settings.policies_i18n ?? {};
  const {
    register,
    reset,
    handleSubmit,
    formState: { isDirty, isSubmitting },
  } = useForm<Values>({
    values: Object.fromEntries(
      POLICY_KEYS.map((key) => [key, { ar: saved[key]?.ar ?? "", en: saved[key]?.en ?? "" }]),
    ) as Values,
  });

  async function onSubmit(values: Values) {
    // The whole set is sent: what is missing is removed
    const policies: Partial<Values> = {};
    for (const key of POLICY_KEYS) {
      const ar = values[key].ar.trim();
      const en = values[key].en.trim();
      if (ar || en) policies[key] = { ar, en };
    }
    if (handle(await updateStore({ policies }))) reset(values);
  }

  return (
    <SettingsCard title={t("title")} description={t("description")}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {POLICY_KEYS.map((key) => (
          <fieldset key={key}>
            <legend className={labelClass}>{tLabel(key)}</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {(["ar", "en"] as const).map((lang) => (
                <Textarea
                  key={lang}
                  {...register(`${key}.${lang}`)}
                  aria-label={`${tLabel(key)} (${t(lang)})`}
                  placeholder={t(lang)}
                  dir={lang === "ar" ? "rtl" : "ltr"}
                  maxLength={1000}
                  className={textareaClass}
                />
              ))}
            </div>
          </fieldset>
        ))}

        {isDirty && (
          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting} className={submitClass}>
              {isSubmitting && <Spinner />}
              {isSubmitting ? tCommon("saving") : tCommon("save")}
            </Button>
          </div>
        )}
      </form>
    </SettingsCard>
  );
}
