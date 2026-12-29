"use client";

import { useFormatter, useTranslations } from "next-intl";

import type { Step } from "@/lib/store-application";
import type { City } from "@/types/global";
import { useApplicationValues, type Category } from "./form";

// A row of the summary, with a way back to the step that set it
function ReviewRow({
  label,
  children,
  onEdit,
}: {
  label: string;
  children: React.ReactNode;
  onEdit: () => void;
}) {
  const t = useTranslations("StoreOpen.review");
  return (
    <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-start sm:gap-4">
      <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#8A8678] sm:w-40 sm:shrink-0 sm:pt-0.5">
        {label}
      </dt>
      <dd className="min-w-0 flex-1 wrap-break-word text-sm font-semibold text-[#1A1A14] sm:text-end">
        {children}
      </dd>
      <button
        type="button"
        onClick={onEdit}
        className="cursor-pointer self-start text-xs font-semibold text-[#1B6B4A] underline-offset-2 hover:underline"
      >
        {t("edit")}
        <span className="sr-only">: {label}</span>
      </button>
    </div>
  );
}

// Everything the user entered, step by step
export default function ReviewSummary({
  countryName,
  cities,
  categories,
  goTo,
}: {
  countryName: string;
  cities: City[];
  categories: Category[];
  goTo: (step: Step) => void;
}) {
  const t = useTranslations("StoreOpen");
  const format = useFormatter();
  const values = useApplicationValues();
  const city = cities.find((c) => String(c.id) === values.city_id);
  const description = values.description.trim();
  const vat = values.vat_number.trim();
  const images = [
    values.logo && t("review.logo", { file: values.logo.name }),
    values.cover && t("review.cover", { file: values.cover.name }),
  ].filter((line): line is string => Boolean(line));

  const row = (label: string, step: Step, children: React.ReactNode) => (
    <ReviewRow label={t(`review.${label}`)} onEdit={() => goTo(step)}>
      {children}
    </ReviewRow>
  );

  return (
    <dl className="divide-y divide-[#efe8db] overflow-hidden rounded-xl border border-[#e8e2d6]">
      {row(
        "storeName",
        "store",
        <>
          <span dir="auto">{values.name_en}</span>
          {" / "}
          <span dir="rtl" lang="ar">
            {values.name_ar}
          </span>
        </>,
      )}
      {description &&
        row(
          "about",
          "store",
          <span dir="auto" className="whitespace-pre-line font-normal">
            {description}
          </span>,
        )}
      {images.length > 0 &&
        row(
          "images",
          "store",
          images.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          )),
        )}
      {row("location", "store", [city?.name, countryName].filter(Boolean).join(", "))}
      {row(
        "categories",
        "store",
        format.list(
          categories.filter((c) => values.categories.includes(c.key)).map((c) => c.name),
        ),
      )}
      {row("vat", "store", vat ? <span dir="ltr">{vat}</span> : t("review.notVatRegistered"))}
      {row(
        "licence",
        "licence",
        <>
          <span dir="ltr">{values.licence_number}</span>
          {" · "}
          {values.licence_authority}
          <span className="mt-0.5 block text-xs font-normal text-[#8A8678]">
            {values.licence?.name}
          </span>
        </>,
      )}
      {row(
        "licenceExpiry",
        "licence",
        values.licence_expires_at &&
          format.dateTime(new Date(`${values.licence_expires_at}T00:00:00Z`), {
            // A calendar day, the same in every time zone
            timeZone: "UTC",
            dateStyle: "long",
          }),
      )}
      {row(
        "activities",
        "licence",
        format.list(values.licence_activities.map((key) => t(`licence.activity.${key}`))),
      )}
      {row(
        "authorisation",
        "authorisation",
        values.is_owner === "1"
          ? t("review.owner")
          : t("review.authorised", { file: values.authorisation_letter?.name ?? "" }),
      )}
      {row("address", "location", <span dir="auto">{values.address}</span>)}
      {row("storefront", "location", values.storefront?.name)}
    </dl>
  );
}
