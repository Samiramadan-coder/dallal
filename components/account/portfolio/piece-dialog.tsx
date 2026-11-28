"use client";

import { useId } from "react";
import { toast } from "sonner";
import { X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Controller,
  type Control,
  useForm,
  useWatch,
  type FieldError,
  type FieldPath,
  type SubmitHandler,
} from "react-hook-form";

import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { fieldA11yProps } from "@/components/form/input";
import { useCountryParam } from "@/i18n/navigation";
import { currencyLabel } from "@/lib/currency";
import { useCurrency } from "@/hook/use-currency";
import { useMetalRates } from "@/hook/use-metal-rates";
import { addPortfolioItem, updatePortfolioItem } from "@/lib/portfolio";
import {
  PORTFOLIO_ITEM_TYPES,
  PORTFOLIO_NAME_MAX,
  PORTFOLIO_UNITS,
  portfolioItemSchema,
  type PortfolioItem,
  type PortfolioItemFormData,
} from "@/types/portfolio";

// When the browse country has no gold prices (API down), still offer the
// common karats
const FALLBACK_KARATS = ["24", "22", "21", "18"];

const labelClass =
  "mb-2 block text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground rtl:tracking-normal";
const inputClass =
  "h-12 w-full rounded-xl border border-[rgba(27,107,74,0.18)] bg-white px-4 text-sm text-foreground outline-none transition-colors placeholder:text-[#B5B0A0] focus:border-[#1B6B4A] aria-invalid:border-destructive";

function Field({
  id,
  label,
  optional,
  error,
  children,
}: {
  id: string;
  label: string;
  // Text shown after the label, e.g. "Optional"
  optional?: string;
  error?: FieldError;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
        {optional && (
          <span className="ms-1.5 font-medium normal-case tracking-normal text-[#B5B0A0]">
            ({optional})
          </span>
        )}
      </label>
      {children}
      {error?.message && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-destructive">
          {error.message}
        </p>
      )}
    </div>
  );
}

// Add a piece to the gold portfolio, or edit `item` when given
export default function PieceDialog({
  open,
  onOpenChange,
  item,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item?: PortfolioItem;
}) {
  const t = useTranslations("Account.portfolio.add");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto rounded-2xl bg-white p-0 ring-0 sm:max-w-md"
      >
        <div className="flex items-center justify-between bg-background px-6 py-5">
          <DialogTitle className="text-xl font-bold text-card-foreground ltr:font-playfair">
            {t(item ? "editTitle" : "title")}
          </DialogTitle>
          <DialogClose
            aria-label={t("close")}
            className="rounded-md p-1 text-[rgba(245,240,232,0.6)] transition-colors hover:text-card-foreground"
          >
            <X className="size-5" />
          </DialogClose>
        </div>
        <DialogDescription className="sr-only">
          {t("description")}
        </DialogDescription>
        {/* Mounted only while open, so every opening starts from the
            piece's saved values (or empty) */}
        {open && <PieceForm item={item} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

// A select bound to the form, labelled like the inputs
function SelectField<N extends "type" | "karat" | "unit">({
  control,
  name,
  id,
  label,
  error,
  options,
}: {
  control: Control<PortfolioItemFormData>;
  name: N;
  id: string;
  label: string;
  error?: FieldError;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <span id={`${id}-label`} className={labelClass}>
        {label}
      </span>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <Select value={field.value} onValueChange={field.onChange}>
            <SelectTrigger
              id={id}
              aria-labelledby={`${id}-label`}
              aria-invalid={error ? true : undefined}
              className="h-12! w-full rounded-xl border border-[rgba(27,107,74,0.18)] bg-white px-4 text-sm font-medium text-foreground focus-visible:border-[#1B6B4A] aria-invalid:border-destructive"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              {options.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
      {error?.message && (
        <p className="mt-1.5 text-xs text-destructive">{error.message}</p>
      )}
    </div>
  );
}

function PieceForm({
  item,
  onDone,
}: {
  item?: PortfolioItem;
  onDone: () => void;
}) {
  const t = useTranslations("Account.portfolio.add");
  const id = useId();
  const locale = useLocale();
  const country = useCountryParam();
  const { label: browseCurrency } = useCurrency();
  // An edited piece keeps its own currency (it may be from another country)
  const currency = item
    ? currencyLabel(item.currency, locale)
    : browseCurrency;
  const rates = useMetalRates().gold.filter((r) => Number(r.karat) <= 24);
  const karats = rates.length
    ? rates.map((r) => ({ value: r.karat, label: r.label }))
    : FALLBACK_KARATS.map((k) => ({ value: k, label: `${k}K` }));
  // A piece from another country may use a karat this one doesn't price
  if (item && !karats.some((k) => k.value === item.karat)) {
    karats.push({ value: item.karat, label: `${item.karat}K` });
  }
  const defaultKarat =
    karats.find((k) => k.value === "22")?.value ?? karats[0].value;

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PortfolioItemFormData>({
    resolver: zodResolver(portfolioItemSchema(t)),
    defaultValues: item
      ? {
          type: item.type,
          name: item.name ?? "",
          karat: item.karat,
          weight: String(item.weight),
          unit: item.unit,
          purchase_price:
            item.purchase_price != null
              ? String(item.purchase_price.amount)
              : "",
          purchase_date: item.purchase_date?.slice(0, 10) ?? "",
        }
      : {
          type: "jewellery",
          name: "",
          karat: defaultKarat,
          weight: "",
          unit: "gram",
          purchase_price: "",
          purchase_date: "",
        },
  });

  // The button stays dimmed until the required weight is filled (type and
  // karat always have a value)
  const weight = useWatch({ control, name: "weight" });
  const ready = !!weight;

  const onSubmit: SubmitHandler<PortfolioItemFormData> = async (data) => {
    const result = item
      ? await updatePortfolioItem(item.id, item.country, data)
      : await addPortfolioItem(country ?? "", data);

    if (result.ok) {
      toast.success(result.data.message || t(item ? "saved" : "success"));
      onDone();
      return;
    }

    for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
      if (field in data) {
        setError(field as FieldPath<PortfolioItemFormData>, {
          type: "server",
          message,
        });
      }
    }
    toast.error(result.message);
  };

  const fid = (name: string) => `${id}-${name}`;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-5 px-6 pb-6 pt-6"
    >
      <Field
        id={fid("name")}
        label={t("name.label")}
        optional={t("optional")}
        error={errors.name}
      >
        <input
          {...register("name")}
          {...fieldA11yProps(fid("name"), errors.name)}
          placeholder={t("name.placeholder")}
          maxLength={PORTFOLIO_NAME_MAX}
          autoComplete="off"
          className={inputClass}
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <SelectField
          control={control}
          name="type"
          id={fid("type")}
          label={t("type.label")}
          error={errors.type}
          options={PORTFOLIO_ITEM_TYPES.map((v) => ({
            value: v,
            label: t(`type.options.${v}`),
          }))}
        />
        <SelectField
          control={control}
          name="karat"
          id={fid("karat")}
          label={t("karat.label")}
          error={errors.karat}
          options={karats}
        />

        <Field
          id={fid("weight")}
          label={t("weight.label")}
          error={errors.weight}
        >
          <input
            {...register("weight")}
            {...fieldA11yProps(fid("weight"), errors.weight)}
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            dir="ltr"
            className={inputClass}
          />
        </Field>
        <SelectField
          control={control}
          name="unit"
          id={fid("unit")}
          label={t("unit.label")}
          error={errors.unit}
          options={PORTFOLIO_UNITS.map((v) => ({
            value: v,
            label: t(`unit.options.${v}`),
          }))}
        />

        <Field
          id={fid("price")}
          label={t("price.label")}
          optional={t("optional")}
          error={errors.purchase_price}
        >
          <div className="relative">
            <input
              {...register("purchase_price")}
              {...fieldA11yProps(fid("price"), errors.purchase_price)}
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              dir="ltr"
              className={cn(inputClass, "pe-14")}
            />
            <span className="pointer-events-none absolute inset-e-4 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">
              {currency}
            </span>
          </div>
        </Field>
        <Field
          id={fid("date")}
          label={t("date.label")}
          optional={t("optional")}
          error={errors.purchase_date}
        >
          <input
            {...register("purchase_date")}
            {...fieldA11yProps(fid("date"), errors.purchase_date)}
            type="date"
            max={today}
            className={inputClass}
          />
        </Field>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className={cn(
          "inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1B6B4A] text-sm font-bold text-[#FAF6EF] transition-all hover:bg-[#15573C]",
          (!ready || isSubmitting) && "opacity-50",
        )}
      >
        {isSubmitting && <Spinner className="size-3.5" />}
        {t(item ? "save" : "submit")}
      </button>
    </form>
  );
}
