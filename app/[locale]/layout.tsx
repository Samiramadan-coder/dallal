import { Metadata } from "next";
import "@/assets/css/globals.css";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { getSession } from "@/lib/session";
import SessionEnded from "@/components/auth/session-ended";
import { Toaster } from "@/components/ui/toaster";
import MotionProvider from "@/components/motion/motion-config";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { UserProvider } from "@/providers/user-data";
import { SavedListingsProvider } from "@/providers/saved-listings";
import { IdentityGateProvider } from "@/providers/identity-gate";
import { notFound } from "next/navigation";
import { DirectionProvider } from "@/components/ui/direction";
import ViewAsBanner from "@/components/view-as/view-as-banner";
import PushListener from "@/components/notifications/push-listener";
import UnreadPoller from "@/components/notifications/unread-poller";
import { getRegisteredPushDevice } from "@/lib/push-device";
import { isProduction } from "@/lib/env";
import { getSiteUrl } from "@/lib/site-url";
import TestEnvBar from "@/components/test-env-bar";
import {
  Inter,
  Playfair_Display,
  IBM_Plex_Sans_Arabic,
} from "next/font/google";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

// Arabic UI font. Not a variable font, so the weights must be listed.
const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-plex-arabic",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  // 10 files (5 weights × 2 subsets): preloading them on every page held
  // back the hero image. Text shows in the fallback font until they arrive
  preload: false,
});

// The site's name after every page title ("Gold price today | Dallal
// Hoolee"), and the title and description of pages that set none
export async function generateMetadata({
  params,
}: Omit<Props, "children">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
    namespace: "Seo.site",
  });

  return {
    // Makes canonical / hreflang URLs absolute (required by search engines)
    metadataBase: await getSiteUrl(),
    title: { default: t("title"), template: `%s | ${t("name")}` },
    description: t("description"),
    applicationName: t("name"),
    openGraph: { siteName: t("name"), type: "website" },
    // Test environments stay out of search results (DH-178)
    ...(!isProduction && { robots: { index: false, follow: false } }),
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const dir = locale === "ar" ? "rtl" : "ltr";

  const [{ user, ended }, pushDevice] = await Promise.all([
    getSession(),
    getRegisteredPushDevice(),
  ]);

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${inter.variable} ${playfair.variable} ${plexArabic.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <MotionProvider>
        <UserProvider initialUser={user}>
          <NuqsAdapter>
            <NextIntlClientProvider>
              <DirectionProvider dir={dir}>
                {/* "Verify your identity first" for actions that need KYC */}
                <IdentityGateProvider>
                  {/* The filled hearts on listing cards */}
                  <SavedListingsProvider>
                    {/* "You're viewing the account as …" (admin view-as) */}
                    <TestEnvBar />
                    <ViewAsBanner />
                    {ended ? <SessionEnded /> : children}
                  </SavedListingsProvider>
                </IdentityGateProvider>
                <Toaster />
                {/* Web push (FCM) for the signed-in user */}
                {user && (
                  <>
                    <PushListener
                      registeredToken={pushDevice?.userId === user.id ? pushDevice.token : null}
                    />
                    {/* Header counts without a push or a page load */}
                    <UnreadPoller />
                  </>
                )}
              </DirectionProvider>
            </NextIntlClientProvider>
          </NuqsAdapter>
        </UserProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
