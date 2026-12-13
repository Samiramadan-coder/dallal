// Title and summary line of each alert, ready to show

import { getLocale, getTranslations } from "next-intl/server";

import { buildAlertSummary } from "@/lib/alert-summary";
import type { Alert } from "@/types/saved";

import { getCatalogFor } from "./catalog";
import { getCities, getCountries } from "./global";

export type AlertText = { title: string; summary: string };

export async function getAlertSummaries(
  alerts: Alert[],
): Promise<Map<number, AlertText>> {
  const [t, locale, countries] = await Promise.all([
    getTranslations("Browse"),
    getLocale(),
    getCountries(),
  ]);

  // An alert may belong to another country than the URL's; catalog and cities
  // are cached, so alerts of one country share the request
  const entries = await Promise.all(
    alerts.map(async (alert): Promise<[number, AlertText]> => {
      const [catalog, cities] = await Promise.all([
        getCatalogFor(alert.country),
        alert.params.city_id ? getCities(alert.country) : [],
      ]);
      const country = countries.find((c) => c.code === alert.country);
      const parts = buildAlertSummary(alert, {
        catalog,
        cities,
        country,
        locale,
        t,
      });

      // Alerts made in the app, or older ones, may have no name
      const name = alert.name?.trim();
      const details = name ? parts.filter((part) => part !== name) : [];
      const place = country ? `${country.flag} ${country.name}` : alert.country;

      return [
        alert.id,
        {
          title: name || parts.join(" · "),
          summary: [place, ...details].join(" · "),
        },
      ];
    }),
  );

  return new Map(entries);
}
