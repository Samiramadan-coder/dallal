"use client";

import Image from "@/components/reusable/app-image";
import { useTranslations } from "next-intl";
import { ImageOff } from "lucide-react";

import Price from "@/components/reusable/price";
import { Link } from "@/i18n/navigation";
import { mediaUrl } from "@/lib/listing-media";
import type { ListingCard } from "@/types/search";

// The first products (featured first, as the API sends them)
export default function CardProducts({
  storeId,
  products,
  total,
}: {
  storeId: number;
  products: ListingCard[];
  total: number;
}) {
  const t = useTranslations("NearbyStores.card");

  return (
    <div className="mt-3">
      <Link
        href={`/browse?store_id=${storeId}`}
        className="text-xs font-semibold text-[#1B6B4A] hover:underline"
      >
        {t("listings", { count: total })}
      </Link>
      {products.length > 0 && (
        <ul className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {products.slice(0, 6).map((product) => {
            const image = mediaUrl(product.cover?.thumb_url ?? product.cover?.url);
            return (
              <li key={product.id} className="w-24 shrink-0">
                <Link href={`/listing/${product.id}`} title={product.title}>
                  <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                    {image ? (
                      <Image src={image} alt={product.title} fill sizes="96px" className="object-cover" />
                    ) : (
                      <ImageOff
                        aria-label={product.title}
                        className="absolute inset-0 m-auto size-5 text-muted-foreground"
                      />
                    )}
                  </div>
                  <p className="mt-1 text-xs font-semibold">
                    <Price value={product.price.amount} currency={product.price.currency} digits={0} />
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
