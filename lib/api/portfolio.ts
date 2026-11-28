import "server-only";

import { unstable_rethrow } from "next/navigation";
import { api } from "./client";
import type { Portfolio } from "@/types/portfolio";

// The signed-in user's gold portfolio, valued at today's prices by the API.
// Not cached: it's per user and changes with every add/edit/remove.
// null when the API fails, so the page can show an error instead of an
// empty portfolio (which would read as "you have nothing")
export async function getPortfolio(): Promise<Portfolio | null> {
  try {
    const res = await api.get<{ data: Portfolio }>("/v1/me/portfolio");
    return res.data;
  } catch (error) {
    // A 401 redirects to sign-in
    unstable_rethrow(error);
    console.error("[portfolio] failed to load the portfolio", error);
    return null;
  }
}
