"use client";

import { useTranslations } from "next-intl";
import { Navigation, Phone } from "lucide-react";

import FollowButton from "@/components/listing-page/follow-button";
import { StoreFollowProvider } from "@/components/store-profile/store-follow";
import { Link } from "@/i18n/navigation";
import type { MapCard } from "@/types/map";

const actionClass =
  "inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D9D1BD] px-3 text-xs font-bold text-[#1B6B4A] transition-colors hover:border-[#1B6B4A]";

export default function CardActions({
  store,
  actions,
  onDirections,
}: {
  store: MapCard["store"];
  actions: MapCard["actions"];
  onDirections: () => void;
}) {
  const t = useTranslations("NearbyStores.card");

  return (
    <>
      <Link
        href={`/store/${store.slug}`}
        className="mt-3 block rounded-lg bg-[#1B6B4A] py-2.5 text-center text-sm font-bold text-white hover:bg-[#165a3e]"
      >
        {t("viewStore")}
      </Link>

      <div className="mt-2 flex flex-wrap gap-2">
        <a
          href={actions.directions_url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onDirections}
          className={actionClass}
        >
          <Navigation className="size-3.5" />
          {t("directions")}
        </a>
        {actions.call && (
          <a href={`tel:${actions.call}`} className={actionClass}>
            <Phone className="size-3.5" />
            {t("call")}
          </a>
        )}
        <StoreFollowProvider
          storeId={store.id}
          slug={store.slug}
          initialFollowing={actions.is_following}
          initialFollowers={0}
        >
          <FollowButton storeSlug={store.slug} />
        </StoreFollowProvider>
      </div>
    </>
  );
}
