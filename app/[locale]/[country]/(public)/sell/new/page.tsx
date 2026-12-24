import type { Metadata } from "next";
import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";
import { getLocale, getTranslations } from "next-intl/server";
import { isIdVerified } from "@/lib/kyc";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "@/i18n/server-navigation";
import { getCatalog } from "@/lib/api/catalog";
import { getCities, getCountries } from "@/lib/api/global";
import { getSelectedCountry } from "@/lib/api/selected-country";
import { getMySellRequests } from "@/lib/api/sell-requests";
import { SELL_CATEGORIES } from "@/lib/sell-form/fields";
import AccountLoadError from "@/components/account/load-error";
import MotionProvider from "@/components/motion/motion-config";
import Reveal from "@/components/motion/reveal";
import SellRequestForm from "@/components/sell-form/sell-request-form";

const SELL_PATH = "/sell";

// Private page: keep it out of search results
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Signed-out visitors are sent to sign-in by the proxy
// (see PROTECTED_ROUTES in lib/auth-routes.ts)
export default async function Page() {
  const locale = await getLocale();

  // Selling needs a verified ID. The Start buttons ask for it first; this
  // catches a typed URL or a stale link
  const user = await getCurrentUser();
  if (!isIdVerified(user)) {
    return redirect({ href: SELL_PATH, locale });
  }

  const [t, catalog, selected, countries, requests] = await Promise.all([
    getTranslations("Sell.new"),
    getCatalog(),
    getSelectedCountry(),
    getCountries(),
    getMySellRequests(),
  ]);
  // A request goes to the stores of the user's own country (city_id must be
  // in it), whichever country they browse
  const own = user?.primary_country?.toUpperCase();
  const country = countries.find((c) => c.code.toUpperCase() === own) ?? selected;
  const cities = country ? await getCities(country.code) : [];
  const categories = catalog.categories.filter((category) => SELL_CATEGORIES.has(category.key));

  return (
    <MotionProvider>
      <div className="min-h-screen bg-card-foreground">
        <section className="mt-30 bg-background text-card-foreground">
          <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 md:py-14">
            <Reveal onMount>
              <h1
                className={cn(
                  headingFont(locale),
                  "text-balance text-4xl font-bold leading-tight md:text-5xl",
                )}
              >
                {t("title")}
              </h1>
            </Reveal>
            <Reveal onMount delay={0.1}>
              <p className="mt-3 text-pretty text-base leading-relaxed text-[#D9D1BD]">
                {t("description")}
              </p>
            </Reveal>
          </div>
        </section>

        <div className="mx-auto max-w-3xl px-4 pt-8 pb-16 sm:px-6 md:pt-10 md:pb-20">
          {country && categories.length && cities.length ? (
            <SellRequestForm
              categories={categories}
              commonFields={catalog.common_fields}
              cities={cities}
              currency={country.currency}
              usage={requests ? { active: requests.active, max: requests.max_active } : null}
            />
          ) : (
            <AccountLoadError message={t("loadError")} />
          )}
        </div>
      </div>
    </MotionProvider>
  );
}
