"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { toast } from "@/lib/toast";

import { Spinner } from "@/components/ui/spinner";
import { useRouter } from "@/i18n/navigation";
import { createListingDraft, publishListing, updateListing } from "@/lib/listing-actions";
import { canSwitchPricing, formFields, LISTING_STEPS, pricingModeOf, stepOfField, type ListingStep } from "@/lib/listing-form/fields";
import {
  EMPTY_LISTING,
  toDraftInput,
  toFormValues,
  withDefaults,
  type ListingFormValues,
} from "@/lib/listing-form/values";
import type { CatalogCategory, CatalogField } from "@/types/catalog";
import type { City } from "@/types/global";
import type { Listing, ListingMode } from "@/types/listing";
import type { SilverRates } from "@/lib/listing-form/silver-estimate";
import CategoryStep from "./category-step";
import { ListingWizardProvider } from "./context";
import DetailsStep from "./details-step";
import PhotosStep from "./photos-step";
import PriceStep from "./price-step";
import ReviewStep from "./review-step";
import { Progress } from "./step-header";
import { primaryButton, secondaryButton } from "./styles";
import SubmitError, { type SubmitFailure } from "./submit-error";
import { useStepCheck } from "./use-step-check";
import { scrollPageTo } from "@/lib/scroll-to";

const MAKING_KEYS = new Set(["making_charge_type", "making_charge_value"]);
// Statuses Publish applies to; the others are changed from the listings page
const PUBLISHABLE = new Set(["draft", "rejected"]);

// Creates or edits a listing, from the catalog's fields. The draft is saved
// when leaving the price step (photos need its id); after that the
// category can't change. Edit opens on the details step
export default function ListingWizard({
  mode,
  categories,
  commonFields,
  cities,
  currency = null,
  makingCategories = [],
  silverRates = null,
  listing: saved = null,
  doneHref,
}: {
  mode: ListingMode;
  // The seller's market only
  categories: CatalogCategory[];
  commonFields: CatalogField[];
  cities: City[];
  // The listing country's currency code
  currency?: string | null;
  // Categories the store has a usual making charge for (store mode)
  makingCategories?: string[];
  // Silver's price per gram by purity, for a store's live silverware
  silverRates?: SilverRates | null;
  // Editing
  listing?: Listing | null;
  // The listings page, after publishing or leaving
  doneHref: string;
}) {
  const t = useTranslations("ListingForm");
  const router = useRouter();
  const topRef = useRef<HTMLDivElement>(null);
  const [listing, setListing] = useState<Listing | null>(saved);
  const [step, setStep] = useState<ListingStep>(saved ? "details" : "category");
  const [formError, setFormError] = useState<SubmitFailure | null>(null);
  const [photosError, setPhotosError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const fieldsOf = (category: CatalogCategory | undefined) =>
    category ? formFields(category, commonFields) : [];
  const initial = saved?.category ? categories.find((c) => c.key === saved.category) : undefined;

  const form = useForm<ListingFormValues>({
    defaultValues: saved ? toFormValues(saved, fieldsOf(initial)) : EMPTY_LISTING,
  });
  const categoryKey = useWatch({ control: form.control, name: "category" });
  const category = categories.find((c) => c.key === categoryKey) ?? null;
  const hasMakingDefault = mode === "store" && !!category && makingCategories.includes(category.key);

  // The store's usual making charge stands in for a missing one
  const fields = useMemo(() => {
    const all = category ? formFields(category, commonFields) : [];
    return hasMakingDefault
      ? all.map((field) => (MAKING_KEYS.has(field.key) ? { ...field, required: false } : field))
      : all;
  }, [category, commonFields, hasMakingDefault]);

  const check = useStepCheck({ form, mode, category, fields, listing });
  const first: ListingStep = listing ? "details" : "category";
  const index = LISTING_STEPS.indexOf(step);

  function goTo(next: ListingStep) {
    setStep(next);
    setFormError(null);
    scrollPageTo(topRef.current);
  }

  function pickCategory(key: string) {
    const picked = categories.find((c) => c.key === key);
    const values = withDefaults(
      { ...form.getValues(), category: key, type: "", pricing_mode: picked?.pricing_mode ?? "fixed" },
      fieldsOf(picked),
    );
    form.reset(values, { keepDefaultValues: true });
  }

  // Saves the draft (or the edit) and opens the photos
  function save() {
    if (!category) return;
    const input = toDraftInput(form.getValues(), fields, pricingModeOf(category, form.getValues(), mode));
    // Only a store's silverware chooses; the others keep their category's
    if (!canSwitchPricing(category, mode)) delete input.pricing_mode;
    startTransition(async () => {
      const result = listing
        ? await updateListing(mode, listing.id, { type: input.type, attributes: input.attributes, pricing_mode: input.pricing_mode, price: input.price, min_price: input.min_price })
        : await createListingDraft(mode, input);

      if (!result.ok) {
        // Field errors go back to their step; the rest is shown here
        const steps = Object.entries(result.fieldErrors ?? {}).map(([name, message]) => {
          form.setError(name as keyof ListingFormValues, { message });
          return stepOfField(name.replace(/^attributes\./, ""));
        });
        const earliest = LISTING_STEPS.find((s) => steps.includes(s));
        if (earliest && earliest !== step) goTo(earliest);
        // A store's luxury watch: the API's answer belongs on the brand. A
        // store doesn't sell to merchants, so no link either way
        if (result.code === "luxury_brand" && mode === "store") {
          const brand = fields.find((field) => /brand/i.test(field.key));
          if (brand) {
            form.setError(`attributes.${brand.key}`, { message: result.message });
            goTo(stepOfField(brand.key));
          } else setFormError({ message: result.message });
          return;
        }
        setFormError(result);
        return;
      }
      setListing(result.data.listing);
      goTo("photos");
    });
  }

  function publish() {
    if (!listing) return;
    startTransition(async () => {
      const result = await publishListing(mode, listing.id);
      if (!result.ok) {
        setFormError(result);
        return;
      }
      if (result.data.message) toast.success(result.data.message);
      router.push(doneHref);
    });
  }

  function next() {
    const { ok, photosError: problem } = check(step);
    setPhotosError(problem ?? null);
    if (!ok) return;
    if (step === "price") save();
    else if (step === "review") {
      if (listing && PUBLISHABLE.has(listing.status)) publish();
      else router.push(doneHref);
    } else goTo(LISTING_STEPS[index + 1]);
  }

  function back() {
    if (step === first) router.push(doneHref);
    else goTo(LISTING_STEPS[index - 1]);
  }

  const submitLabel =
    step === "price"
      ? t("saveAndContinue")
      : step !== "review"
        ? t("continue")
        : listing && PUBLISHABLE.has(listing.status)
          ? t("publish")
          : t("done");

  return (
    <div ref={topRef} className="scroll-mt-40">
      <Progress step={step} />

      <ListingWizardProvider
        value={{ mode, category, fields, cities, currency, listing, setListing, hasMakingDefault, silverRates }}
      >
        <FormProvider {...form}>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              next();
            }}
            noValidate
            className="rounded-2xl border border-[#efe8db] bg-white p-5 shadow-[0_8px_30px_rgba(26,26,20,0.04)] sm:p-8"
          >
            {step === "category" && <CategoryStep categories={categories} onPick={pickCategory} />}
            {step === "details" && <DetailsStep />}
            {step === "price" && <PriceStep />}
            {step === "photos" && <PhotosStep error={photosError} />}
            {step === "review" && <ReviewStep />}

            {formError && <SubmitError failure={formError} onAddCertificate={() => goTo("photos")} />}

            <div className="mt-8 flex gap-3">
              <button type="button" onClick={back} disabled={isPending} className={secondaryButton}>
                {step === first ? t("cancel") : t("back")}
              </button>
              {step === "review" && listing && PUBLISHABLE.has(listing.status) && (
                <button
                  type="button"
                  onClick={() => router.push(doneHref)}
                  disabled={isPending}
                  className={secondaryButton}
                >
                  {t("keepDraft")}
                </button>
              )}
              <button type="submit" disabled={isPending} className={primaryButton}>
                {isPending && <Spinner className="size-4" />}
                {submitLabel}
              </button>
            </div>
          </form>
        </FormProvider>
      </ListingWizardProvider>
    </div>
  );
}
