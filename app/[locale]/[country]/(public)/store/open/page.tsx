import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { getCategories } from "@/lib/api/catalog";
import { getCities, getCountries } from "@/lib/api/global";
import { getCountryCode, getSelectedCountry } from "@/lib/api/selected-country";
import { getMyStoreApplications } from "@/lib/api/stores";
import ApplicationStatus from "@/components/store-open/application-status";
import OpenStore from "@/components/store-open/open-store";
import RegisterInterest from "@/components/store-open/register-interest";

// Private page: keep it out of search results
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("StoreOpen");
  return {
    title: t("title"),
    robots: { index: false, follow: false },
  };
}

// Signed-out visitors are sent to sign-in by the proxy (see
// PROTECTED_ROUTES in lib/auth-routes.ts). The links here ask for a
// verified ID first, and so does the Start button, for a typed URL
export default async function Page() {
  // The store opens in the country of the URL
  const countryCode = (await getCountryCode()).toUpperCase();
  const [country, cities, categories, applications, countries] =
    await Promise.all([
      getSelectedCountry(),
      getCities(countryCode),
      getCategories("merchant"),
      getMyStoreApplications(),
      getCountries(),
    ]);

  // Newest first: the latest one decides what this page shows
  const application = applications.find(
    (item) => item.country.toUpperCase() === countryCode,
  );
  // Rejected: show why, and let them apply again below
  const canApply = !application || application.status === "rejected";

  return (
    <div className="min-h-screen bg-card-foreground text-foreground">
      <div className="mx-auto mt-30 max-w-3xl space-y-10 px-4 py-10 sm:px-6 md:py-14">
        {application && <ApplicationStatus application={application} />}

        {canApply && (
          <OpenStore
            countryCode={countryCode}
            countryName={country?.name ?? countryCode}
            cities={cities}
            categories={categories.map(({ key, name }) => ({ key, name }))}
          />
        )}

        <RegisterInterest
          countries={countries.filter((c) => c.status === "coming_soon")}
        />
      </div>
    </div>
  );
}
