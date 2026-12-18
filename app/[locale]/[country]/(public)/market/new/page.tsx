import type { Metadata } from "next";
import { cn } from "@/lib/utils";
import { headingFont } from "@/constants/marketplace";
import { getLocale, getTranslations } from "next-intl/server";
import { isIdVerified } from "@/lib/kyc";
import { getCurrentUser } from "@/lib/session";
import { getMyMarket } from "@/lib/api/market";
import LimitIndicator from "@/components/market/limit-indicator";
import { redirect } from "@/i18n/server-navigation";
import ListingFormLoader from "@/components/listing-form/listing-form-loader";

const MARKET_PATH = "/market";
const MY_LISTINGS = "/account/listings";

// Private page: keep it out of search results
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Signed-out visitors are sent to sign-in by the proxy
// (see PROTECTED_ROUTES in lib/auth-routes.ts)
export default async function Page() {
  const locale = await getLocale();
  // Posting needs a verified ID. The Post buttons ask for it first; this
  // catches a typed URL or a stale link
  if (!isIdVerified(await getCurrentUser())) {
    return redirect({ href: MARKET_PATH, locale });
  }

  const [t, market] = await Promise.all([getTranslations("Market.new"), getMyMarket()]);

  return (
    <div className="min-h-screen bg-card-foreground">
      <section className="mt-30 bg-background text-card-foreground">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14">
          <h1
            className={cn(
              headingFont(locale),
              "text-balance text-4xl font-bold leading-tight md:text-5xl",
            )}
          >
            {t("title")}
          </h1>
          <p className="mt-3 text-pretty text-base leading-relaxed text-[#D9D1BD]">
            {t("description")}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 md:py-10">
        {market && <LimitIndicator limit={market.limit} className="mb-6" />}
        <ListingFormLoader mode="personal" doneHref={MY_LISTINGS} />
      </div>
    </div>
  );
}
