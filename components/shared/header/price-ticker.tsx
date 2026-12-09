"use client";

import { changeTrend, cn } from "@/lib/utils";
import Marquee from "react-fast-marquee";
import { useLocale, useTranslations } from "next-intl";
import { TrendingDown, TrendingUp } from "lucide-react";
import { useCurrency } from "@/hook/use-currency";
import { useMetalRates } from "@/hook/use-metal-rates";
import { usePathname } from "@/i18n/navigation";
import { useMetalPrices } from "@/providers/metal-prices";

const TICKER_KARATS = ["24", "22", "21"];

export default function PriceTicker() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("Navbar.ticker");
  const metalRates = useMetalRates();
  const { format, label: currency } = useCurrency();
  const today = new Date().toLocaleDateString(
    locale === "ar" ? "ar-AE" : "en-GB",
    { day: "2-digit", month: "short", year: "numeric" },
  );

  const marketClosed = useMetalPrices()?.market_open === false;

  // The karats people trade most, in the API's order. A country pricing none
  // of them still gets its top karats instead of no gold at all
  const tickerGold = metalRates.gold.filter((r) =>
    TICKER_KARATS.includes(r.karat),
  );
  const items = [
    ...(tickerGold.length ? tickerGold : metalRates.gold.slice(0, 3)).map(
      (r) => ({ ...r, name: t("gold", { karat: r.label }) }),
    ),
    ...metalRates.silver.slice(0, 1).map((r) => ({ ...r, name: t("silver") })),
  ];

  // Hidden on the home page and auth pages.
  // No prices (API down): no empty bar
  if (pathname === "/" || pathname.includes("auth") || items.length === 0) {
    return null;
  }

  return (
    <div className="flex h-9 w-full overflow-hidden bg-card">
      <div className="flex shrink-0 items-center bg-[#caaa43] px-4 text-[11px] font-bold uppercase tracking-wider text-background sm:px-6">
        {t("title", { currency })}
      </div>

      {/* Prices are the last close until the market reopens */}
      {marketClosed && (
        <div className="flex shrink-0 items-center gap-1.5 border-e border-[#caaa43]/20 px-3 text-[11px] font-semibold text-[#F87171] sm:px-4">
          <span aria-hidden className="size-1.5 rounded-full bg-[#F87171]" />
          {t("marketClosed")}
        </div>
      )}

      <div
        dir="ltr"
        className="flex min-w-0 flex-1 items-center overflow-hidden"
      >
        <Marquee
          speed={40}
          pauseOnHover
          gradient={false}
          direction={locale === "ar" ? "right" : "left"}
          // The library sets only overflow-x: hidden, so overflow-y becomes
          // auto; the Arabic font's taller lines then showed a scrollbar
          className="w-full overflow-y-hidden"
        >
          <div
            className="flex items-center gap-8 px-6"
            dir={locale === "ar" ? "rtl" : "ltr"}
          >
            {items.map((item) => {
              const trend =
                item.change === null ? "flat" : changeTrend(item.change);
              return (
                <span
                  key={item.name}
                  className="inline-flex items-center gap-2"
                >
                  <span className="text-xs font-medium text-[#e8d5a0]">
                    {item.name}
                  </span>
                  <span className="text-sm font-bold text-white">
                    {format(item.price)}
                  </span>
                  {/* No previous close yet (e.g. launch day): no percentage */}
                  {item.change === null ? (
                    <span className="text-xs text-[#B9B5A6]">—</span>
                  ) : (
                    <span
                      dir="ltr"
                      className={cn(
                        "inline-flex items-center gap-0.5 text-xs",
                        trend === "up"
                          ? "text-[#3DAF77]"
                          : trend === "down"
                            ? "text-[#F87171]"
                            : "text-[#B9B5A6]",
                      )}
                    >
                      {trend === "up" ? (
                        <TrendingUp className="size-3" />
                      ) : trend === "down" ? (
                        <TrendingDown className="size-3" />
                      ) : null}
                      {trend === "up" ? "+" : ""}
                      {trend === "flat" ? "0.00" : item.change.toFixed(2)}%
                    </span>
                  )}
                </span>
              );
            })}
          </div>
        </Marquee>
      </div>

      {/* Server and browser clocks can differ around midnight. */}
      <div
        suppressHydrationWarning
        className="hidden shrink-0 items-center px-5 text-xs text-[#E8D5A0] sm:flex"
      >
        {today}
      </div>
    </div>
  );
}
