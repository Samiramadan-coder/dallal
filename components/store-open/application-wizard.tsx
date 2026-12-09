"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { MapPin } from "lucide-react";
import { toast } from "sonner";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Controller,
  useForm,
  useWatch,
  type Control,
  type FieldErrors,
} from "react-hook-form";

import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { fieldA11yProps, LabeledField } from "@/components/form/input";
import { controlClass, labelClass } from "@/components/account/profile/styles";
import { useRouter } from "@/i18n/navigation";
import { applyForStore } from "@/lib/store-actions";
import {
  crossFieldErrors,
  EMPTY_APPLICATION,
  formFieldOf,
  MAX_DESCRIPTION,
  MAX_LOGO_BYTES,
  STEP_FIELDS,
  STEPS,
  stepOf,
  storeApplicationSchema,
  toApplicationFormData,
  type Step,
  type StoreApplicationField,
  type StoreApplicationValues,
} from "@/lib/store-application";
import { LICENCE_ACTIVITIES } from "@/types/store";
import type { City } from "@/types/global";
import FilePicker from "./file-picker";
import LocationMap from "./location-map";

type Category = { key: string; name: string };

// Somewhere sensible when the country has no cities (Dubai)
const DEFAULT_CENTER = { lat: 25.2048, lng: 55.2708 };

const primaryButton =
  "inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F4A31] px-4 text-sm font-bold text-white transition-colors hover:bg-[#145C3C] disabled:cursor-not-allowed disabled:opacity-60";
const secondaryButton =
  "inline-flex h-12 flex-1 cursor-pointer items-center justify-center rounded-xl border border-[#d5e2dc] bg-white px-4 text-sm font-bold text-[#1A1A14] transition-colors hover:bg-[#f4f8f6] disabled:opacity-60";

// A checkbox drawn as a chip (categories, licence activities)
function ChipGroup({
  id,
  label,
  options,
  value,
  onChange,
  error,
}: {
  id: string;
  label: string;
  options: Category[];
  value: string[];
  onChange: (next: string[]) => void;
  error?: string;
}) {
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className={labelClass}>{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = value.includes(option.key);
          return (
            <label
              key={option.key}
              className={cn(
                "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors has-focus-visible:ring-2 has-focus-visible:ring-[#1B6B4A]/30",
                checked
                  ? "border-[#1B6B4A] bg-[#eef5f1] text-[#0F4A31]"
                  : "border-[#dbe7e1] bg-white text-[#4A4840] hover:bg-[#f7f4ee]",
              )}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={checked}
                onChange={() =>
                  onChange(
                    checked
                      ? value.filter((key) => key !== option.key)
                      : [...value, option.key],
                  )
                }
              />
              {option.name}
            </label>
          );
        })}
      </div>
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-2 text-[13px] text-[#B3261E]"
        >
          {error}
        </p>
      )}
    </fieldset>
  );
}

function StepHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  const locale = useLocale();
  return (
    <div className="mb-6">
      <h2
        className={cn(
          headingFont(locale),
          "text-2xl font-bold text-[#1A1A14] md:text-3xl",
        )}
      >
        {title}
      </h2>
      <p className="mt-1 text-sm text-[#4A4840]">{description}</p>
    </div>
  );
}

function Progress({ step }: { step: Step }) {
  const t = useTranslations("StoreOpen.steps");
  const current = STEPS.indexOf(step);
  return (
    <ol aria-label={t("label")} className="mb-6 grid grid-cols-5 gap-2">
      {STEPS.map((key, index) => (
        <li key={key} aria-current={index === current ? "step" : undefined}>
          <span
            className={cn(
              "block h-1.5 rounded-full",
              index <= current ? "bg-[#1B6B4A]" : "bg-[#e6dfcd]",
            )}
          />
          <span
            className={cn(
              "mt-2 block truncate text-[11px] font-semibold sm:text-xs",
              index === current ? "text-[#1A1A14]" : "text-[#8A8678]",
            )}
          >
            {t(key)}
          </span>
        </li>
      ))}
    </ol>
  );
}

// The review table's row, with a way back to the step that set it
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

function useValues(control: Control<StoreApplicationValues>) {
  return useWatch({ control }) as StoreApplicationValues;
}

// The five steps of POST /v1/stores/applications. Files can't survive a
// reload, so everything stays in memory until it's sent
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
  const format = useFormatter();
  const router = useRouter();
  const topRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<Step>("store");
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    control,
    register,
    trigger,
    setError,
    setValue,
    clearErrors,
    getValues,
    handleSubmit,
    formState: { errors },
  } = useForm<StoreApplicationValues>({
    resolver: zodResolver(storeApplicationSchema(t, countryCode)),
    defaultValues: EMPTY_APPLICATION,
    mode: "onTouched",
  });
  const values = useValues(control);

  // Start opens the wizard where the intro was, often scrolled down
  useEffect(() => {
    topRef.current?.scrollIntoView({ block: "start" });
  }, []);

  const index = STEPS.indexOf(step);
  const city = cities.find((c) => String(c.id) === values.city_id);
  const activityOptions = LICENCE_ACTIVITIES.map((key) => ({
    key,
    name: t(`licence.activity.${key}`),
  }));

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

  function onValid(form: StoreApplicationValues) {
    const extra = crossFieldErrors(
      t,
      form,
      Object.keys(form) as StoreApplicationField[],
    );
    if (extra.length) {
      for (const { field, message } of extra) setError(field, { message });
      goTo(stepOf(extra[0].field));
      return;
    }

    setFormError(null);
    startTransition(async () => {
      const result = await applyForStore(
        toApplicationFormData(form, countryCode),
      );

      if (!result.ok) {
        // Field errors go back to their step; the rest is shown here
        let firstStep: Step | null = null;
        for (const [key, message] of Object.entries(result.fieldErrors ?? {})) {
          const field = formFieldOf(key);
          if (!field) continue;
          setError(field, { message });
          const fieldStep = stepOf(field);
          if (
            firstStep === null ||
            STEPS.indexOf(fieldStep) < STEPS.indexOf(firstStep)
          ) {
            firstStep = fieldStep;
          }
        }
        if (firstStep && firstStep !== step) goTo(firstStep);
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

  function onInvalid(formErrors: FieldErrors<StoreApplicationValues>) {
    const first = STEPS.find((s) =>
      STEP_FIELDS[s].some((field) => formErrors[field]),
    );
    if (first && first !== step) goTo(first);
  }

  // Selects, chips and checkboxes never blur, so "onTouched" would leave
  // an error from Continue on screen after the user fixes it
  function changeAndRevalidate<T>(
    name: StoreApplicationField,
    onChange: (value: T) => void,
  ) {
    return (value: T) => {
      onChange(value);
      if (errors[name]) void trigger(name);
    };
  }

  const fileError = (field: StoreApplicationField) =>
    errors[field]?.message as string | undefined;

  return (
    <div ref={topRef} className="scroll-mt-40">
      <Progress step={step} />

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
          <>
            <StepHeading
              title={t("store.title")}
              description={t("store.description")}
            />
            <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
              <LabeledField
                id="name_ar"
                label={t("store.nameAr")}
                error={errors.name_ar}
                labelClassName={labelClass}
              >
                <Input
                  {...register("name_ar")}
                  {...fieldA11yProps("name_ar", errors.name_ar)}
                  dir="rtl"
                  lang="ar"
                  className={controlClass}
                />
              </LabeledField>
              <LabeledField
                id="name_en"
                label={t("store.nameEn")}
                error={errors.name_en}
                labelClassName={labelClass}
              >
                <Input
                  {...register("name_en")}
                  {...fieldA11yProps("name_en", errors.name_en)}
                  dir="ltr"
                  lang="en"
                  className={controlClass}
                />
              </LabeledField>

              <LabeledField
                id="country"
                label={t("store.country")}
                labelClassName={labelClass}
              >
                <Input
                  id="country"
                  value={countryName}
                  readOnly
                  className={controlClass}
                />
              </LabeledField>
              <LabeledField
                id="city_id"
                label={t("store.city")}
                error={errors.city_id}
                labelClassName={labelClass}
              >
                <Controller
                  control={control}
                  name="city_id"
                  render={({ field }) => (
                    <Select
                      name={field.name}
                      value={field.value}
                      onValueChange={changeAndRevalidate(
                        "city_id",
                        field.onChange,
                      )}
                    >
                      <SelectTrigger
                        {...fieldA11yProps("city_id", errors.city_id)}
                        ref={field.ref}
                        onBlur={field.onBlur}
                        className={`${controlClass} w-full data-[size=default]:h-12`}
                      >
                        <SelectValue placeholder={t("store.cityPlaceholder")} />
                      </SelectTrigger>
                      <SelectContent position="popper">
                        {cities.map((c) => (
                          <SelectItem key={c.id} value={String(c.id)}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </LabeledField>

              <div className="sm:col-span-2">
                <Controller
                  control={control}
                  name="categories"
                  render={({ field }) => (
                    <ChipGroup
                      id="categories"
                      label={t("store.categories")}
                      options={categories}
                      value={field.value}
                      onChange={changeAndRevalidate(
                        "categories",
                        field.onChange,
                      )}
                      error={errors.categories?.message}
                    />
                  )}
                />
              </div>

              <LabeledField
                id="vat_number"
                label={t("store.vat")}
                error={errors.vat_number}
                labelClassName={labelClass}
                className="sm:col-span-2"
              >
                <Input
                  {...register("vat_number")}
                  {...fieldA11yProps("vat_number", errors.vat_number)}
                  inputMode="numeric"
                  dir="ltr"
                  className={`${controlClass} rtl:text-end`}
                />
                <p className="text-xs text-[#8A8678]">{t("store.vatHint")}</p>
              </LabeledField>
            </div>

            {/* Optional: published with the store on approval, and
                editable later from the store profile */}
            <fieldset className="mt-6 rounded-xl border border-[#e8e2d6] p-4 sm:p-5">
              <legend className="px-1.5 text-sm font-bold text-[#1A1A14]">
                {t("store.profile")}
              </legend>
              <p className="-mt-1 mb-5 text-xs text-[#8A8678]">
                {t("store.profileHint")}
              </p>

              <div className="space-y-5">
                <LabeledField
                  id="description"
                  label={t("store.about")}
                  error={errors.description}
                  labelClassName={labelClass}
                >
                  <Textarea
                    {...register("description")}
                    {...fieldA11yProps("description", errors.description)}
                    dir="auto"
                    rows={3}
                    maxLength={MAX_DESCRIPTION}
                    placeholder={t("store.aboutPlaceholder")}
                    className={`${controlClass} h-auto min-h-24 py-3`}
                  />
                  <p
                    className="text-end text-xs text-[#8A8678]"
                    aria-live="polite"
                  >
                    {t("store.aboutCount", {
                      count: values.description.length,
                      max: MAX_DESCRIPTION,
                    })}
                  </p>
                </LabeledField>

                <Controller
                  control={control}
                  name="logo"
                  render={({ field }) => (
                    <FilePicker
                      id="logo"
                      label={t("store.logo")}
                      kind="image"
                      maxBytes={MAX_LOGO_BYTES}
                      hint={t("store.logoHint")}
                      value={field.value}
                      onChange={(file) => {
                        field.onChange(file);
                        clearErrors("logo");
                      }}
                      error={fileError("logo")}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="cover"
                  render={({ field }) => (
                    <FilePicker
                      id="cover"
                      label={t("store.cover")}
                      kind="image"
                      shape="wide"
                      hint={t("store.coverHint")}
                      value={field.value}
                      onChange={(file) => {
                        field.onChange(file);
                        clearErrors("cover");
                      }}
                      error={fileError("cover")}
                    />
                  )}
                />
              </div>
            </fieldset>
          </>
        )}

        {step === "licence" && (
          <>
            <StepHeading
              title={t("licence.title")}
              description={t("licence.description")}
            />
            <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Controller
                  control={control}
                  name="licence"
                  render={({ field }) => (
                    <FilePicker
                      id="licence"
                      label={t("licence.file")}
                      kind="document"
                      value={field.value}
                      onChange={(file) => {
                        field.onChange(file);
                        if (file) clearErrors("licence");
                      }}
                      error={fileError("licence")}
                    />
                  )}
                />
              </div>

              <LabeledField
                id="licence_number"
                label={t("licence.number")}
                error={errors.licence_number}
                labelClassName={labelClass}
              >
                <Input
                  {...register("licence_number")}
                  {...fieldA11yProps("licence_number", errors.licence_number)}
                  dir="ltr"
                  className={`${controlClass} rtl:text-end`}
                />
              </LabeledField>
              <LabeledField
                id="licence_authority"
                label={t("licence.authority")}
                error={errors.licence_authority}
                labelClassName={labelClass}
              >
                <Input
                  {...register("licence_authority")}
                  {...fieldA11yProps(
                    "licence_authority",
                    errors.licence_authority,
                  )}
                  className={controlClass}
                />
              </LabeledField>
              <LabeledField
                id="licence_expires_at"
                label={t("licence.expiry")}
                error={errors.licence_expires_at}
                labelClassName={labelClass}
              >
                <Input
                  {...register("licence_expires_at")}
                  {...fieldA11yProps(
                    "licence_expires_at",
                    errors.licence_expires_at,
                  )}
                  type="date"
                  className={controlClass}
                />
              </LabeledField>

              <div className="sm:col-span-2">
                <Controller
                  control={control}
                  name="licence_activities"
                  render={({ field }) => (
                    <ChipGroup
                      id="licence_activities"
                      label={t("licence.activities")}
                      options={activityOptions}
                      value={field.value}
                      onChange={changeAndRevalidate(
                        "licence_activities",
                        field.onChange,
                      )}
                      error={errors.licence_activities?.message}
                    />
                  )}
                />
              </div>
            </div>
          </>
        )}

        {step === "authorisation" && (
          <>
            <StepHeading
              title={t("authorisation.title")}
              description={t("authorisation.description")}
            />
            <Controller
              control={control}
              name="is_owner"
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={(next) => {
                    field.onChange(next);
                    clearErrors("authorisation_letter");
                  }}
                  aria-label={t("authorisation.title")}
                  className="gap-3"
                >
                  {(["1", "0"] as const).map((option) => {
                    const key = option === "1" ? "owner" : "authorised";
                    const checked = field.value === option;
                    return (
                      <label
                        key={option}
                        htmlFor={`is_owner_${option}`}
                        className={cn(
                          "flex cursor-pointer items-center justify-between gap-4 rounded-xl border px-4 py-3.5 transition-colors",
                          checked
                            ? "border-[#1B6B4A] bg-[#eef5f1]"
                            : "border-[#e8e2d6] bg-white hover:bg-[#faf7ef]",
                        )}
                      >
                        <span>
                          <span className="block text-sm font-bold text-[#1A1A14]">
                            {t(`authorisation.${key}.title`)}
                          </span>
                          <span className="mt-0.5 block text-xs text-[#4A4840]">
                            {t(`authorisation.${key}.body`)}
                          </span>
                        </span>
                        <RadioGroupItem
                          id={`is_owner_${option}`}
                          value={option}
                        />
                      </label>
                    );
                  })}
                </RadioGroup>
              )}
            />

            {values.is_owner === "0" && (
              <div className="mt-5">
                <Controller
                  control={control}
                  name="authorisation_letter"
                  render={({ field }) => (
                    <FilePicker
                      id="authorisation_letter"
                      label={t("authorisation.letter")}
                      kind="document"
                      value={field.value}
                      onChange={(file) => {
                        field.onChange(file);
                        if (file) clearErrors("authorisation_letter");
                      }}
                      error={fileError("authorisation_letter")}
                    />
                  )}
                />
              </div>
            )}
          </>
        )}

        {step === "location" && (
          <>
            <StepHeading
              title={t("location.title")}
              description={t("location.description")}
            />
            <fieldset className="rounded-xl border border-[#e8e2d6] p-4 sm:p-5">
              <legend className="flex items-center gap-1.5 px-1.5 text-sm font-bold text-[#1A1A14]">
                <MapPin className="size-4 text-[#C9A24D]" aria-hidden />
                {t("location.mainShop")}
              </legend>

              <div className="space-y-5">
                <div>
                  <Controller
                    control={control}
                    name="lat"
                    render={({ field }) => (
                      <LocationMap
                        // Opens on the chosen city until a pin is placed
                        key={values.city_id}
                        value={
                          values.lat !== null && values.lng !== null
                            ? { lat: values.lat, lng: values.lng }
                            : null
                        }
                        fallback={
                          city
                            ? { lat: city.lat, lng: city.lng }
                            : cities[0]
                              ? { lat: cities[0].lat, lng: cities[0].lng }
                              : DEFAULT_CENTER
                        }
                        onChange={({ lat, lng }) => {
                          field.onChange(lat);
                          // lng has no control of its own
                          setValue("lng", lng);
                          clearErrors("lat");
                        }}
                      />
                    )}
                  />
                  {errors.lat && (
                    <p role="alert" className="mt-1 text-[13px] text-[#B3261E]">
                      {errors.lat.message}
                    </p>
                  )}
                </div>

                <LabeledField
                  id="address"
                  label={t("location.address")}
                  error={errors.address}
                  labelClassName={labelClass}
                >
                  <Input
                    {...register("address")}
                    {...fieldA11yProps("address", errors.address)}
                    autoComplete="street-address"
                    className={controlClass}
                  />
                  <p className="text-xs text-[#8A8678]">
                    {t("location.addressHint")}
                  </p>
                </LabeledField>

                <Controller
                  control={control}
                  name="storefront"
                  render={({ field }) => (
                    <FilePicker
                      id="storefront"
                      label={t("location.storefront")}
                      kind="photo"
                      hint={t("location.storefrontHint")}
                      value={field.value}
                      onChange={(file) => {
                        field.onChange(file);
                        if (file) clearErrors("storefront");
                      }}
                      error={fileError("storefront")}
                    />
                  )}
                />
              </div>
            </fieldset>
          </>
        )}

        {step === "review" && (
          <>
            <StepHeading
              title={t("review.title")}
              description={t("review.description")}
            />
            <dl className="divide-y divide-[#efe8db] overflow-hidden rounded-xl border border-[#e8e2d6]">
              <ReviewRow
                label={t("review.storeName")}
                onEdit={() => goTo("store")}
              >
                <span dir="auto">{values.name_en}</span>
                {" / "}
                <span dir="rtl" lang="ar">
                  {values.name_ar}
                </span>
              </ReviewRow>
              {values.description.trim() && (
                <ReviewRow
                  label={t("review.about")}
                  onEdit={() => goTo("store")}
                >
                  <span dir="auto" className="whitespace-pre-line font-normal">
                    {values.description.trim()}
                  </span>
                </ReviewRow>
              )}
              {(values.logo || values.cover) && (
                <ReviewRow
                  label={t("review.images")}
                  onEdit={() => goTo("store")}
                >
                  {[
                    values.logo && t("review.logo", { file: values.logo.name }),
                    values.cover &&
                      t("review.cover", { file: values.cover.name }),
                  ]
                    .filter(Boolean)
                    .map((line) => (
                      <span key={line as string} className="block">
                        {line}
                      </span>
                    ))}
                </ReviewRow>
              )}
              <ReviewRow
                label={t("review.location")}
                onEdit={() => goTo("store")}
              >
                {[city?.name, countryName].filter(Boolean).join(", ")}
              </ReviewRow>
              <ReviewRow
                label={t("review.categories")}
                onEdit={() => goTo("store")}
              >
                {format.list(
                  categories
                    .filter((c) => values.categories.includes(c.key))
                    .map((c) => c.name),
                )}
              </ReviewRow>
              <ReviewRow label={t("review.vat")} onEdit={() => goTo("store")}>
                {values.vat_number.trim() ? (
                  <span dir="ltr">{values.vat_number.trim()}</span>
                ) : (
                  t("review.notVatRegistered")
                )}
              </ReviewRow>
              <ReviewRow
                label={t("review.licence")}
                onEdit={() => goTo("licence")}
              >
                <span dir="ltr">{values.licence_number}</span>
                {" · "}
                {values.licence_authority}
                <span className="mt-0.5 block text-xs font-normal text-[#8A8678]">
                  {values.licence?.name}
                </span>
              </ReviewRow>
              <ReviewRow
                label={t("review.licenceExpiry")}
                onEdit={() => goTo("licence")}
              >
                {values.licence_expires_at &&
                  format.dateTime(
                    new Date(`${values.licence_expires_at}T00:00:00`),
                    {
                      dateStyle: "long",
                    },
                  )}
              </ReviewRow>
              <ReviewRow
                label={t("review.activities")}
                onEdit={() => goTo("licence")}
              >
                {format.list(
                  values.licence_activities.map((key) =>
                    t(`licence.activity.${key}`),
                  ),
                )}
              </ReviewRow>
              <ReviewRow
                label={t("review.authorisation")}
                onEdit={() => goTo("authorisation")}
              >
                {values.is_owner === "1"
                  ? t("review.owner")
                  : t("review.authorised", {
                      file: values.authorisation_letter?.name ?? "",
                    })}
              </ReviewRow>
              <ReviewRow
                label={t("review.address")}
                onEdit={() => goTo("location")}
              >
                <span dir="auto">{values.address}</span>
              </ReviewRow>
              <ReviewRow
                label={t("review.storefront")}
                onEdit={() => goTo("location")}
              >
                {values.storefront?.name}
              </ReviewRow>
            </dl>

            <p className="mt-6 rounded-xl bg-[#0B1F14] px-5 py-4 text-sm leading-relaxed text-white">
              {t("review.notice")}
            </p>

            <Controller
              control={control}
              name="confirm"
              render={({ field }) => (
                <div className="mt-5">
                  <label
                    htmlFor="confirm"
                    className="flex cursor-pointer items-start gap-3"
                  >
                    <Checkbox
                      id="confirm"
                      ref={field.ref}
                      checked={field.value}
                      onCheckedChange={(checked) =>
                        changeAndRevalidate(
                          "confirm",
                          field.onChange,
                        )(checked === true)
                      }
                      aria-invalid={errors.confirm ? true : undefined}
                      aria-describedby={
                        errors.confirm ? "confirm-error" : undefined
                      }
                      className="mt-0.5 size-5"
                    />
                    <span className="text-sm text-[#1A1A14]">
                      {t("review.confirm")}
                    </span>
                  </label>
                  {errors.confirm && (
                    <p
                      id="confirm-error"
                      role="alert"
                      className="mt-2 text-[13px] text-[#B3261E]"
                    >
                      {errors.confirm.message}
                    </p>
                  )}
                </div>
              )}
            />
          </>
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
          <button
            type="button"
            onClick={back}
            disabled={isPending}
            className={secondaryButton}
          >
            {t("back")}
          </button>
          <button type="submit" disabled={isPending} className={primaryButton}>
            {isPending && <Spinner className="size-4" />}
            {step === "review" ? t("submit") : t("continue")}
          </button>
        </div>
      </form>
    </div>
  );
}
