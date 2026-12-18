"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { FormProvider, useForm, useWatch } from "react-hook-form";

import ConfirmDialog from "@/components/account/confirm-dialog";
import { alertClass, hintClass, primaryButton } from "@/components/listing-form/styles";
import Appear from "@/components/motion/appear";
import Reveal from "@/components/motion/reveal";
import RevealStack from "@/components/motion/reveal-stack";
import { Spinner } from "@/components/ui/spinner";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { EMPTY_LISTING, withDefaults } from "@/lib/listing-form/values";
import { MAX_ACTIVE_HOURS, sellFields, type SellFormValues } from "@/lib/sell-form/fields";
import type { CatalogCategory, CatalogField } from "@/types/catalog";
import type { City } from "@/types/global";
import CategoryPicker from "./category-picker";
import DetailsSection from "./details-section";
import LocationSection from "./location-section";
import PhotosSection from "./photos-section";
import TypeSection from "./type-section";
import { useSendRequest } from "./use-send-request";

export default function SellRequestForm({
  categories,
  commonFields,
  cities,
  currency,
  usage,
}: {
  categories: CatalogCategory[];
  commonFields: CatalogField[];
  cities: City[];
  currency: string;
  // Open requests used; null when it couldn't be loaded
  usage: { active: number; max: number } | null;
}) {
  const t = useTranslations("Sell.form");
  const form = useForm<SellFormValues>({
    defaultValues: {
      ...EMPTY_LISTING,
      city: cities[0] ? String(cities[0].id) : "",
      expected_price: "",
      note: "",
    },
  });
  const [photos, setPhotos] = useState<File[]>([]);

  const key = useWatch({ control: form.control, name: "category" });
  const category = categories.find((item) => item.key === key) ?? null;
  const fields = useMemo(
    () => (category ? sellFields(category, commonFields) : []),
    [category, commonFields],
  );
  const { send, pending, photosError, error, noMerchants, closeNoMerchants } = useSendRequest({
    form,
    category,
    fields,
    photos,
  });

  function pick(next: CatalogCategory) {
    const values = form.getValues();
    // The details of another category don't carry over; city, price and note do
    form.reset(
      withDefaults(
        { ...values, category: next.key, type: "", attributes: {} },
        sellFields(next, commonFields),
      ) as SellFormValues,
    );
  }

  return (
    <FormProvider {...form}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        className="flex flex-col gap-6"
      >
        <Reveal onMount delay={0.2}>
          <CategoryPicker categories={categories} value={key} onPick={pick} />
        </Reveal>

        {/* The sections fade up in turn once a category is picked; the details
            replay on a new category, since they change with it */}
        {category && (
          <RevealStack start={0} step={0.06} className="flex flex-col gap-6">
            {category.types.length > 0 && <TypeSection category={category} />}
            {/* Remounts per category, so no field keeps another's state */}
            <DetailsSection key={category.key} fields={fields} cities={cities} />
            <PhotosSection photos={photos} onChange={setPhotos} error={photosError} />
            <LocationSection cities={cities} currency={currency} category={category.key} />

            <div className="flex flex-col">
              {usage && (
                <p className={cn(hintClass, "mb-4")}>
                  {t("usage", { hours: MAX_ACTIVE_HOURS, active: usage.active, max: usage.max })}
                </p>
              )}
              <Appear show={!!error} className="pb-4">
                {error && (
                  <div role="alert" className={alertClass}>
                    <p>{error.message}</p>
                    {error.limit && (
                      <Link href="/account/sell-requests" className="mt-1 inline-block font-bold underline">
                        {t("myRequests")}
                      </Link>
                    )}
                  </div>
                )}
              </Appear>
              <button type="submit" disabled={pending} className={cn(primaryButton, "flex-none")}>
                {pending && <Spinner className="size-4" />}
                {pending ? t("sending") : t("send")}
              </button>
            </div>
          </RevealStack>
        )}
      </form>

      <ConfirmDialog
        open={noMerchants !== null}
        onOpenChange={(open) => !open && closeNoMerchants()}
        title={t("noMerchants.title")}
        body={noMerchants ?? ""}
        cancel={t("noMerchants.cancel")}
        confirm={t("noMerchants.confirm")}
        onConfirm={() => send(true)}
        pending={pending}
      />
    </FormProvider>
  );
}
