import { CircleCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";

import type { StoreLicence as Licence } from "@/types/store-page";

import { eyebrow } from "./section";

// The trade licence our team checked; the number comes masked from the API
export default async function StoreLicence({
  licence,
  countryName,
}: {
  licence: Licence;
  countryName: string | null;
}) {
  const t = await getTranslations("StoreProfile.licence");

  return (
    <>
      <dl className="grid gap-4 sm:grid-cols-3">
        <div>
          <dt className={eyebrow}>{t("number")}</dt>
          <dd className="mt-1 font-mono text-sm" dir="ltr">
            {licence.number}
          </dd>
        </div>
        <div>
          <dt className={eyebrow}>{t("issuer")}</dt>
          <dd className="mt-1 text-sm">{licence.authority}</dd>
        </div>
        <div>
          <dt className={eyebrow}>{t("country")}</dt>
          <dd className="mt-1 text-sm">{countryName ?? licence.country}</dd>
        </div>
      </dl>
      <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
        <CircleCheck className="size-3.5 text-[#1B6B4A]" />
        {t("note")}
      </p>
    </>
  );
}
