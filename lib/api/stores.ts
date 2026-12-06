import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";

import { api } from "./client";
import type { StoreApplication } from "@/types/store";

// The signed-in user's store applications, newest first. Never cached:
// our team changes their status
export const getMyStoreApplications = cache(
  async (): Promise<StoreApplication[]> => {
    try {
      const res = await api.get<{ data: StoreApplication[] }>(
        "/v1/stores/applications",
        { cache: "no-store" },
      );
      return res.data;
    } catch (error) {
      unstable_rethrow(error);
      console.error("[stores] failed to load the applications", error);
      return [];
    }
  },
);
