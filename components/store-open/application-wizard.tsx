"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm, type FieldErrors } from "react-hook-form";

import { Spinner } from "@/components/ui/spinner";
import { useRouter } from "@/i18n/navigation";
import { applyForStore } from "@/lib/store-actions";
import {
  crossFieldErrors,
  earliestStep,
  EMPTY_APPLICATION,
  formFieldOf,
  STEP_FIELDS,
  STEPS,
  storeApplicationSchema,
  toApplicationFormData,
  type Step,
  type StoreApplicationField,
  type StoreApplicationValues,
} from "@/lib/store-application";
import type { City } from "@/types/global";
import type { Category } from "./wizard/form";
import { Progress } from "./wizard/step-header";
import StoreStep from "./wizard/store-step";
import LicenceStep from "./wizard/licence-step";
import AuthorisationStep from "./wizard/authorisation-step";
import LocationStep from "./wizard/location-step";
import ReviewStep from "./wizard/review-step";

const primaryButton =
  "inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F4A31] px-4 text-sm font-bold text-white transition-colors hover:bg-[#145C3C] disabled:cursor-not-allowed disabled:opacity-60";
const secondaryButton =
  "inline-flex h-12 flex-1 cursor-pointer items-center justify-center rounded-xl border border-[#d5e2dc] bg-white px-4 text-sm font-bold text-[#1A1A14] transition-colors hover:bg-[#f4f8f6] disabled:opacity-60";

// The five steps of POST /v1/stores/applications (each in ./wizard). Files
// can't survive a reload, so everything stays in memory until it's sent
export default function ApplicationWizard({
  countryCode,
  countryName,
  cities,
  categories,
  onCancel,
}: {
  countryCode: string;
  countryName: string;
  cities: City[];
  // The catalog's merchant categories
  categories: Category[];
  // Back on the first step: to the intro
  onCancel: () => void;
}) {
  const t = useTranslations("StoreOpen");
  const router = useRouter();
  const topRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<Step>("store");
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<StoreApplicationValues>({
    resolver: zodResolver(storeApplicationSchema(t, countryCode)),
    defaultValues: EMPTY_APPLICATION,
    mode: "onTouched",
  });
  const { trigger, setError, getValues, handleSubmit } = form;

  // Start opens the wizard where the intro was, often scrolled down
  useEffect(() => {
    topRef.current?.scrollIntoView({ block: "start" });
  }, []);

  const index = STEPS.indexOf(step);

  function goTo(next: Step) {
    setStep(next);
    setFormError(null);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Validates the step's fields; shows the first problem
  async function validate(fields: readonly StoreApplicationField[]) {
    const valid = await trigger([...fields], { shouldFocus: true });
    const extra = crossFieldErrors(t, getValues(), fields);
    for (const { field, message } of extra) setError(field, { message });
    return valid && extra.length === 0;
  }

  async function next() {
    if (await validate(STEP_FIELDS[step])) goTo(STEPS[index + 1]);
  }

  function back() {
    if (index === 0) onCancel();
    else goTo(STEPS[index - 1]);
  }

  // Shows the earliest step with a problem
  function goToFirstError(fields: StoreApplicationField[]) {
    const first = earliestStep(fields);
    if (first && first !== step) goTo(first);
  }

  function onValid(values: StoreApplicationValues) {
    const extra = crossFieldErrors(t, values, Object.keys(values) as StoreApplicationField[]);
    if (extra.length) {
      for (const { field, message } of extra) setError(field, { message });
      goToFirstError(extra.map(({ field }) => field));
      return;
    }

    setFormError(null);
    startTransition(async () => {
      const result = await applyForStore(toApplicationFormData(values, countryCode));

      if (!result.ok) {
        // Field errors go back to their step; the rest is shown here
        const fields: StoreApplicationField[] = [];
        for (const [key, message] of Object.entries(result.fieldErrors ?? {})) {
          const field = formFieldOf(key);
          if (!field) continue;
          setError(field, { message });
          fields.push(field);
        }
        goToFirstError(fields);
        setFormError(result.message);
        toast.error(result.message);
        return;
      }

      if (result.data.message) toast.success(result.data.message);
      // The page now shows the application's status, at the top
      window.scrollTo({ top: 0, behavior: "smooth" });
      router.refresh();
    });
  }

  function onInvalid(errors: FieldErrors<StoreApplicationValues>) {
    goToFirstError(Object.keys(errors) as StoreApplicationField[]);
  }

  return (
    <div ref={topRef} className="scroll-mt-40">
      <Progress step={step} />

      <FormProvider {...form}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (step === "review") handleSubmit(onValid, onInvalid)(event);
            else next();
          }}
          noValidate
          className="rounded-2xl border border-[#efe8db] bg-white p-5 shadow-[0_8px_30px_rgba(26,26,20,0.04)] sm:p-8"
        >
          {step === "store" && (
            <StoreStep countryName={countryName} cities={cities} categories={categories} />
          )}
          {step === "licence" && <LicenceStep />}
          {step === "authorisation" && <AuthorisationStep />}
          {step === "location" && <LocationStep cities={cities} />}
          {step === "review" && (
            <ReviewStep
              countryName={countryName}
              cities={cities}
              categories={categories}
              goTo={goTo}
            />
          )}

          {formError && (
            <p
              role="alert"
              className="mt-6 rounded-xl border border-[#f0c9c4] bg-[#fdf1ef] px-4 py-3 text-sm text-[#8C1D18]"
            >
              {formError}
            </p>
          )}

          <div className="mt-8 flex gap-3">
            <button type="button" onClick={back} disabled={isPending} className={secondaryButton}>
              {t("back")}
            </button>
            <button type="submit" disabled={isPending} className={primaryButton}>
              {isPending && <Spinner className="size-4" />}
              {step === "review" ? t("submit") : t("continue")}
            </button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
