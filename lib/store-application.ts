import { z } from "zod";

import { toFormData } from "@/lib/api/form-data";
import { LICENCE_ACTIVITIES } from "@/types/store";

// Client-safe helpers for the open-store wizard (POST /v1/stores/applications)

export const OPEN_STORE_HREF = "/store/open";

// The API's file limits
export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const DOCUMENT_TYPES = ["image/jpeg", "image/png", "application/pdf"];
export const PHOTO_TYPES = ["image/jpeg", "image/png"];
// The store's logo and cover (DH-138)
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_LOGO_BYTES = 2 * 1024 * 1024;
export const MAX_DESCRIPTION = 500;

// VAT numbers are 15 digits in these countries
const FIFTEEN_DIGIT_VAT = new Set(["AE", "SA"]);

type Translate = (key: string) => string;

const file = z.custom<File>((value) => value instanceof File);

export function storeApplicationSchema(t: Translate, countryCode: string) {
  const today = new Date().toISOString().slice(0, 10);
  const fifteenDigits = FIFTEEN_DIGIT_VAT.has(countryCode.toUpperCase());

  return z
    .object({
      name_ar: z.string().trim().min(1, t("errors.nameAr")),
      name_en: z.string().trim().min(1, t("errors.nameEn")),
      // Optional store profile; can be changed later from the store
      description: z.string().trim().max(MAX_DESCRIPTION, t("errors.description")),
      logo: file.nullable(),
      cover: file.nullable(),
      city_id: z.string().min(1, t("errors.city")),
      categories: z.array(z.string()).min(1, t("errors.categories")),
      vat_number: z
        .string()
        .trim()
        .refine(
          (value) => !value || !fifteenDigits || /^\d{15}$/.test(value),
          t("errors.vat"),
        ),

      licence: file.nullable().refine(Boolean, t("errors.licence")),
      licence_number: z.string().trim().min(1, t("errors.number")),
      licence_authority: z.string().trim().min(1, t("errors.authority")),
      // yyyy-mm-dd from <input type="date">, compared as text
      licence_expires_at: z
        .string()
        .refine((value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && value > today, {
          message: t("errors.expiry"),
        }),
      licence_activities: z
        .array(z.enum(LICENCE_ACTIVITIES))
        .min(1, t("errors.activities")),

      is_owner: z.enum(["1", "0"]),
      authorisation_letter: file.nullable(),

      // null until the user places the pin
      lat: z.number().nullable(),
      lng: z.number().nullable(),
      address: z.string().trim().min(1, t("errors.address")),
      storefront: file.nullable().refine(Boolean, t("errors.storefront")),

      confirm: z.boolean().refine(Boolean, t("errors.confirm")),
    });
}

// Checks that depend on more than one field. Kept out of the schema: zod
// skips object refinements while any field (e.g. of a later step) is
// invalid, so a step could never show them
export function crossFieldErrors(
  t: Translate,
  values: StoreApplicationValues,
  fields: readonly StoreApplicationField[],
): { field: StoreApplicationField; message: string }[] {
  const errors: { field: StoreApplicationField; message: string }[] = [];
  if (
    fields.includes("authorisation_letter") &&
    values.is_owner === "0" &&
    !values.authorisation_letter
  ) {
    errors.push({ field: "authorisation_letter", message: t("errors.letter") });
  }
  if (fields.includes("lat") && (values.lat === null || values.lng === null)) {
    errors.push({ field: "lat", message: t("errors.pin") });
  }
  return errors;
}

export type StoreApplicationValues = z.input<
  ReturnType<typeof storeApplicationSchema>
>;

export type StoreApplicationField = keyof StoreApplicationValues;

export const EMPTY_APPLICATION: StoreApplicationValues = {
  name_ar: "",
  name_en: "",
  description: "",
  logo: null,
  cover: null,
  city_id: "",
  categories: [],
  vat_number: "",
  licence: null,
  licence_number: "",
  licence_authority: "",
  licence_expires_at: "",
  licence_activities: [],
  is_owner: "1",
  authorisation_letter: null,
  lat: null,
  lng: null,
  address: "",
  storefront: null,
  confirm: false,
};

export const STEPS = [
  "store",
  "licence",
  "authorisation",
  "location",
  "review",
] as const;
export type Step = (typeof STEPS)[number];

// The fields each step checks before moving on
export const STEP_FIELDS: Record<Step, StoreApplicationField[]> = {
  store: [
    "name_ar",
    "name_en",
    "city_id",
    "categories",
    "vat_number",
    "description",
    "logo",
    "cover",
  ],
  licence: [
    "licence",
    "licence_number",
    "licence_authority",
    "licence_expires_at",
    "licence_activities",
  ],
  authorisation: ["is_owner", "authorisation_letter"],
  location: ["lat", "address", "storefront"],
  review: ["confirm"],
};

// The first step, in wizard order, holding one of these fields
export function earliestStep(fields: readonly StoreApplicationField[]): Step | null {
  return STEPS.find((step) => STEP_FIELDS[step].some((field) => fields.includes(field))) ?? null;
}

// An API error key ("name.ar", "categories.0", "lng") → the form field,
// or null for one the form has no control for (e.g. "country")
export function formFieldOf(apiKey: string): StoreApplicationField | null {
  if (apiKey === "name.ar") return "name_ar";
  if (apiKey === "name.en") return "name_en";
  const root = apiKey.split(".")[0];
  if (root === "lng") return "lat";
  return root in EMPTY_APPLICATION ? (root as StoreApplicationField) : null;
}

// The multipart body the API expects
export function toApplicationFormData(
  values: StoreApplicationValues,
  countryCode: string,
): FormData {
  const isOwner = values.is_owner === "1";
  const vat = values.vat_number.trim();
  const description = values.description.trim();

  return toFormData({
    name: { ar: values.name_ar.trim(), en: values.name_en.trim() },
    // Optional: left out when not given
    description: description || null,
    logo: values.logo,
    cover: values.cover,
    country: countryCode.toUpperCase(),
    city_id: values.city_id,
    licence_number: values.licence_number.trim(),
    licence_authority: values.licence_authority.trim(),
    licence_expires_at: values.licence_expires_at,
    licence_activities: values.licence_activities,
    licence: values.licence,
    is_owner: isOwner,
    // Only for someone acting for the owner
    authorisation_letter: isOwner ? null : values.authorisation_letter,
    lat: values.lat,
    lng: values.lng,
    address: values.address.trim(),
    storefront: values.storefront,
    // Optional: left out when not VAT registered
    vat_number: vat || null,
    categories: values.categories,
  });
}
