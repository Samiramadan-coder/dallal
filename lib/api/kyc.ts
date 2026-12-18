import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import { api } from "./client";
import type { IdType, KycStatus } from "@/types/kyc";

// The signed-in user's verification: never cached, it changes as they go
// through the flow (and through the provider's webhook)
export const getKycStatus = cache(async (): Promise<KycStatus | null> => {
  try {
    const res = await api.get<{ data: KycStatus }>("/v1/kyc/status", {
      cache: "no-store",
    });
    return res.data;
  } catch (error) {
    unstable_rethrow(error);
    console.error("[kyc] failed to load the status", error);
    return null;
  }
});

// IDs accepted in a country (e.g. "AE"). Public and rarely changes, so
// cached for an hour per language, like the countries
export const getIdTypes = cache(
  async (countryCode: string): Promise<IdType[]> => {
    try {
      const res = await api.get<{ data: { id_types: IdType[] } }>(
        "/v1/kyc/id-types",
        {
          query: { country: countryCode.toUpperCase() },
          auth: false,
          next: { revalidate: 3600, tags: ["kyc-id-types"] },
        },
      );
      return res.data.id_types;
    } catch (error) {
      unstable_rethrow(error);
      console.error(
        `[kyc] failed to load the ID types of ${countryCode}`,
        error,
      );
      return [];
    }
  },
);
