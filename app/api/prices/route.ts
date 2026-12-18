import { NextResponse, type NextRequest } from "next/server";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { getMetalPrices } from "@/lib/api/prices";
import { isCountrySegment } from "@/lib/country";

// GET /api/prices?country=ae&locale=ar
// The browse country's current prices, polled by MetalPricesProvider so the
// ticker and price boards update without a reload. The locale is passed
// explicitly: the intl proxy doesn't run on /api routes
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const country = params.get("country");
  const locale = params.get("locale");

  if (!isCountrySegment(country) || !hasLocale(routing.locales, locale)) {
    return NextResponse.json(
      { message: "Invalid parameters" },
      { status: 400 },
    );
  }

  const prices = await getMetalPrices(country!, locale);
  if (!prices) {
    return NextResponse.json(
      { message: "Prices unavailable" },
      { status: 503 },
    );
  }

  return NextResponse.json(prices, {
    // Same freshness as the server cache
    headers: { "Cache-Control": "public, max-age=60, s-maxage=60" },
  });
}
