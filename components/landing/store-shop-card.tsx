import Image from "@/components/reusable/app-image";
import { BadgeCheck, MapPin } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { headingFont } from "@/constants/marketplace";
import { Link } from "@/i18n/navigation";
import { mediaUrl } from "@/lib/listing-media";
import { cn } from "@/lib/utils";
import type { HomeShop } from "@/types/search";

export default async function StoreShopCard({ shop }: { shop: HomeShop }) {
  const [locale, t, tCount] = await Promise.all([
    getLocale(),
    getTranslations("Home.verifiedStores"),
    getTranslations("Browse.toolbar"),
  ]);
  const logo = mediaUrl(shop.logo_url);
  const plan =
    shop.plan && t.has(`plan.${shop.plan}`) ? t(`plan.${shop.plan}`) : null;

  return (
    <Link
      href={`/store/${shop.slug}`}
      className={cn(
        "flex h-full flex-col gap-4 rounded-2xl border bg-card p-5 hover:border-primary/60",
        plan ? "border-primary/55" : "border-primary/20",
      )}
    >
      <div className="flex items-center gap-3">
        {logo ? (
          <Image
            src={logo}
            alt=""
            width={56}
            height={56}
            className="size-14 rounded-xl object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-xl font-bold text-primary"
          >
            {shop.name.charAt(0)}
          </span>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className={`truncate ${headingFont(locale)} text-base font-bold text-card-foreground`}
            >
              {shop.name}
            </span>
            {shop.verified && (
              <BadgeCheck className="size-4 shrink-0 text-primary" />
            )}
          </div>
          {shop.city && (
            <div className="mt-0.5 flex items-center gap-1 text-xs text-[#B9B5A6]">
              <MapPin className="size-3" />
              {shop.city.name}
            </div>
          )}
        </div>
      </div>
      <span className="text-xs text-[#B9B5A6]">
        {tCount("results", { count: shop.listings_count })}
      </span>
      {plan && (
        <span className="self-start rounded-full bg-primary/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
          {plan}
        </span>
      )}
    </Link>
  );
}
