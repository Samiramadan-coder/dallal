"use server";

import { api } from "@/lib/api/client";
import { runAction } from "@/lib/api/errors";
import type { ActionResult } from "@/lib/api/errors";
import { getCities } from "@/lib/api/global";
import type { City } from "@/types/global";
import {
  isWaitlistPhone,
  type MerchantWaitlistFormData,
  type WaitlistFormData,
} from "@/types/waitlist";

type MessageResponse = { message: string };

// Join a coming-soon country's launch waitlist. Open to guests: the token
// is sent when there is one, but a 401 never redirects to sign-in
export async function joinWaitlist(
  countryCode: string,
  values: WaitlistFormData,
): Promise<ActionResult<{ message: string }>> {
  return runAction(async () => {
    // Action arguments come from the client: keep the path segment safe
    const code = String(countryCode)
      .replace(/[^a-z]/gi, "")
      .toUpperCase();
    const contact = String(values.contact).trim();
    // Either `email` or `phone` is sent, never both (DH-26). Asking twice
    // lists the person once; a live country answers 422
    const channel = isWaitlistPhone(contact)
      ? { phone: contact.replace(/[\s-]/g, "") }
      : { email: contact };
    const res = await api.post<MessageResponse>(
      `/v1/countries/${code}/waitlist`,
      { type: "user", name: values.name, ...channel },
      { skipAuthRedirect: true },
    );
    return { message: res.message };
  });
}

// The cities of a coming-soon country, for the merchant form's city picker.
// Empty when the country has none yet (or the API failed): the form then
// asks for the city as text
export async function getWaitlistCities(countryCode: string): Promise<City[]> {
  const code = String(countryCode)
    .replace(/[^a-z]/gi, "")
    .toUpperCase();
  if (code.length !== 2) return [];
  return getCities(code);
}

// A merchant registering interest in opening a store in a coming-soon
// country: shop name, city (free text) and phone
export async function joinMerchantWaitlist(
  countryCode: string,
  values: MerchantWaitlistFormData,
): Promise<ActionResult<{ message: string }>> {
  return runAction(async () => {
    const code = String(countryCode)
      .replace(/[^a-z]/gi, "")
      .toUpperCase();
    const res = await api.post<MessageResponse>(
      `/v1/countries/${code}/waitlist`,
      {
        type: "merchant",
        shop_name: String(values.shop_name).trim(),
        city: String(values.city).trim(),
        phone: String(values.phone).replace(/[\s-]/g, ""),
      },
      { skipAuthRedirect: true },
    );
    return { message: res.message };
  });
}
