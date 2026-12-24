// POST /v1/calculator/* (public, gold only: karats 24/22/21/18/14).
// 422 with data.code = price_unavailable when the country has no published
// price for the karat

type Money = { amount: number; currency: string; formatted: string };

export type CalculatorUnit = "gram" | "tola" | "ounce";
export type MakingType = "percent" | "per_gram" | "fixed";

type Quote = {
  country: string;
  currency: string;
  karat: string;
  label: string;
  weight_grams: number;
  price_per_gram: Money;
  price_updated_at: string;
  /** Rounded to the country's rounding step */
  gold_value: Money;
};

// "Value my gold"
export type ValueRequest = {
  country: string;
  karat: string;
  weight: number;
  unit: CalculatorUnit;
  /** percent of the gold value, an amount per gram, or a fixed amount */
  making?: { type: MakingType; value: number };
};
export type ValueResult = Quote & { making: Money; with_making: Money };

// "If I sell": gold value only, shops don't pay for the making
export type SellRequest = Omit<ValueRequest, "making">;
export type SellResult = Quote & { note: string };

// Weight between units and/or karats (gold of `from_karat` → the weight of
// `to_karat` gold holding the same pure gold)
export type ConvertRequest = {
  weight: number;
  from: CalculatorUnit;
  to: CalculatorUnit;
  from_karat?: string;
  to_karat?: string;
};
export type ConvertResult = ConvertRequest & { result: number };

export type CalculatorOp = "value" | "sell" | "convert";

export type CalculatorRequest = {
  value: ValueRequest;
  sell: SellRequest;
  convert: ConvertRequest;
};
export type CalculatorResult = {
  value: ValueResult;
  sell: SellResult;
  convert: ConvertResult;
};

// POST /v1/calculator/compare: a fixed-price gold listing against the fair
// price, i.e. the gold value plus the average making charge per gram of live
// gold listings of the same type and country (making_source "listings"), or
// the admin's default (making_source "default")
export type CompareResult = {
  listing_id: number;
  seller_price: Money;
  fair_price: Money;
  gold_value: Money;
  average_making_per_gram: Money;
  making_source: "listings" | "default" | (string & {});
  difference: Money;
  difference_pct: number;
  badge: string | null;
  badge_label: string | null;
};
