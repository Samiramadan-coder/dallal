import z from "zod";
import { T } from "@/types/global";

// A phone number: digits with an optional leading "+", spaces and dashes
const PHONE = /^\+?[\d\s-]{6,20}$/;

export const isWaitlistPhone = (value: string) => PHONE.test(value.trim());

export const waitlistSchema = (t: T) =>
  z.object({
    name: z.string().trim().min(1, t("fields.name.required")),
    // Email or phone, whichever the visitor prefers to be notified on
    contact: z
      .string()
      .trim()
      .min(1, t("fields.contact.required"))
      .refine(
        (value) => PHONE.test(value) || z.email().safeParse(value).success,
        t("fields.contact.invalid"),
      ),
  });

export type WaitlistFormData = z.infer<ReturnType<typeof waitlistSchema>>;

// A merchant registering interest in opening a store there
export const merchantWaitlistSchema = (t: T) =>
  z.object({
    shop_name: z.string().trim().min(1, t("merchant.fields.shopName.required")),
    city: z.string().trim().min(1, t("merchant.fields.city.required")),
    phone: z
      .string()
      .trim()
      .min(1, t("merchant.fields.phone.required"))
      .regex(PHONE, t("merchant.fields.phone.invalid")),
  });

export type MerchantWaitlistFormData = z.infer<
  ReturnType<typeof merchantWaitlistSchema>
>;
