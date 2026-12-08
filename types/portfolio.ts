import z from "zod";
import type { T } from "@/types/global";

// What POST /v1/me/portfolio accepts (checked against the API)
export const PORTFOLIO_ITEM_TYPES = ["jewellery", "coin", "bullion"] as const;
export const PORTFOLIO_UNITS = ["gram", "tola", "ounce"] as const;
export const PORTFOLIO_NAME_MAX = 120;

export type PortfolioItemType = (typeof PORTFOLIO_ITEM_TYPES)[number];
export type PortfolioUnit = (typeof PORTFOLIO_UNITS)[number];

const isNumber = (value: string) =>
  value.trim() !== "" && Number.isFinite(Number(value));

// "2026-01-10" from <input type="date">, not after today
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const notFuture = (value: string) =>
  value <= new Date().toISOString().slice(0, 10);

// Field names match the API's, so its validation errors land on them.
// Like the API, only type, karat and weight are required; empty optional
// fields aren't sent
export const portfolioItemSchema = (t: T) =>
  z.object({
    type: z.enum(PORTFOLIO_ITEM_TYPES, t("type.required")),
    name: z
      .string()
      .trim()
      .max(PORTFOLIO_NAME_MAX, t("name.tooLong")),
    karat: z.string().min(1, t("karat.required")),
    weight: z
      .string()
      .min(1, t("weight.required"))
      .refine((v) => isNumber(v) && Number(v) > 0, t("weight.invalid")),
    unit: z.enum(PORTFOLIO_UNITS, t("unit.required")),
    purchase_price: z
      .string()
      .refine(
        (v) => v === "" || (isNumber(v) && Number(v) >= 0),
        t("price.invalid"),
      ),
    purchase_date: z
      .string()
      .refine((v) => v === "" || DATE.test(v), t("date.invalid"))
      .refine((v) => v === "" || notFuture(v), t("date.future")),
  });

export type PortfolioItemFormData = z.infer<
  ReturnType<typeof portfolioItemSchema>
>;

// Body of POST /v1/me/portfolio and PUT /v1/me/portfolio/{id}
export type PortfolioItemPayload = {
  /** Country whose currency prices the piece ("AE"): the browse country
   * when adding, the piece's own when editing */
  country: string;
  type: PortfolioItemType;
  karat: string;
  weight: number;
  unit: PortfolioUnit;
  name?: string | null;
  purchase_price?: number | null;
  /** "2026-01-10" */
  purchase_date?: string | null;
};

// ---- GET /v1/me/portfolio ----

type Money = { amount: number; currency: string; formatted: string };

export type PortfolioItem = {
  id: number;
  type: PortfolioItemType;
  /** Localized, e.g. "مشغولات" */
  type_label: string;
  name: string | null;
  country: string;
  currency: string;
  karat: string;
  /** Localized, e.g. "ذهب عيار 21" */
  label: string;
  weight: number;
  unit: PortfolioUnit;
  weight_grams: number;
  purchase_price: Money | null;
  purchase_date: string | null;
  /** null while the country has no published price for the karat */
  current_value: Money | null;
  /** null without a purchase price or a current value */
  gain: Money | null;
  gain_pct: number | null;
  price_updated_at: string;
};

// One entry per currency: pieces from different countries aren't summed
export type PortfolioTotals = {
  currency: string;
  items: number;
  weight_grams: number;
  current_value: Money;
  purchase_price: Money;
  gain: Money;
  gain_pct: number | null;
};

export type Portfolio = {
  items: PortfolioItem[];
  totals: PortfolioTotals[];
};
