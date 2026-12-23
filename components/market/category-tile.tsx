import Image from "@/components/reusable/app-image";
import { getLocale, getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { headingFont } from "@/constants/marketplace";
import { mediaUrl } from "@/lib/listing-media";
import CategoryIcon from "@/components/reusable/category-icon";
import type { MarketCategoryTile } from "@/types/market";

// One market category: its photo once the admin uploads one, its icon until then
export default async function CategoryTile({ category }: { category: MarketCategoryTile }) {
  const [t, locale] = await Promise.all([getTranslations("Market.categories"), getLocale()]);
  const image = mediaUrl(category.image);

  return (
    <Link
      href={`/market/${category.key}`}
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E8E1D0] bg-white hover:border-[#1B6B4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B6B4A]"
    >
      {image && (
        <span className="relative block aspect-[16/9] bg-[#F0EADB]">
          <Image src={image} alt="" fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover" />
        </span>
      )}
      <span className="flex flex-1 flex-col gap-3 p-4">
        {!image && (
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#E9F3EC] text-[#1B6B4A]">
            <CategoryIcon icon={category.icon} className="size-5" />
          </span>
        )}
        <span className={cn(headingFont(locale), "block text-base font-bold leading-tight text-foreground")}>
          {category.name}
        </span>
        <span className="text-xs font-semibold text-[#1B6B4A]">{t("count", { count: category.count })}</span>
        {category.badge && (
          <span className="mt-auto self-start rounded-full border border-[#E6CF8C] bg-[#FBF3DA] px-2.5 py-0.5 text-[11px] font-bold text-[#6B5210]">
            {category.badge}
          </span>
        )}
      </span>
    </Link>
  );
}
