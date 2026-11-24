import { NextResponse, type NextRequest } from "next/server";
import {
  PRICE_RANGES,
  metals,
  type Metal,
  type PriceRange,
} from "@/constants/marketplace";
import { getPriceHistory } from "@/lib/api/prices";
import { toErrorResponse } from "@/lib/api/route";
import { isCountrySegment } from "@/lib/country";

// GET /api/prices/history?country=ae&metal=gold&karat=21&range=1w
// For the price chart (a Client Component that refetches on range/metal
// changes). The API call is cached server side for 5 minutes
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const country = params.get("country");
  const metal = params.get("metal") as Metal | null;
  const karat = params.get("karat");
  const range = params.get("range") as PriceRange | null;

  if (
    !isCountrySegment(country) ||
    !metal ||
    !metals.includes(metal) ||
    !karat ||
    !/^\d{1,4}$/.test(karat) ||
    !range ||
    !PRICE_RANGES.includes(range)
  ) {
    return NextResponse.json(
      { message: "Invalid parameters" },
      { status: 400 },
    );
  }

  try {
    const history = await getPriceHistory({
      country: country!,
      metal,
      karat,
      range,
    });
    return NextResponse.json(history, {
      // Browsers and CDNs can reuse it as long as the server cache does
      headers: { "Cache-Control": "public, max-age=60, s-maxage=300" },
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
