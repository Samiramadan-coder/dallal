"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import Price from "@/components/reusable/price";
import { useLocale, useTranslations } from "next-intl";
import type { MapStore } from "@/constants/nearby-stores";
import { BadgeCheck, MessageCircle, Navigation, Phone, Star, X } from "lucide-react";

function formatHour(hour: number, locale: string) {
  const date = new Date(2000, 0, 1, hour);
  return new Intl.DateTimeFormat(locale, { hour: "numeric" }).format(date);
}

const actionClass =
  "inline-flex items-center gap-1.5 rounded-full border border-[rgba(27,107,74,0.2)] px-3 py-1.5 text-xs font-semibold text-[#1B6B4A] transition-colors hover:bg-[rgba(27,107,74,0.06)]";

export default function StoreCard({
  store,
  onClose,
  className,
}: {
  store: MapStore;
  // Given in the map popup
  onClose?: () => void;
  className?: string;
}) {
  const locale = useLocale();
  const t = useTranslations("NearbyStores.card");
  const tCities = useTranslations("Cities");

  const distance =
    store.distance < 1
      ? t("meters", { value: Math.round(store.distance * 1000) })
      : t("km", { value: store.distance });

  return (
    <article
      className={cn(
        "flex flex-col rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white p-4 text-foreground shadow-sm",
        className,
      )}
    >
      <header className="flex items-start gap-3">
        <Image
          src={store.logo}
          alt=""
          width={48}
          height={48}
          className="size-12 shrink-0 rounded-full object-cover"
        />
        <div className="min-w-0 flex-1">
          <h3 className="flex items-center gap-1 truncate text-sm font-bold">
            {store.name}
            <BadgeCheck
              className="size-3.5 shrink-0 text-[#1B6B4A]"
              aria-label={t("verified")}
            />
          </h3>
          <p className="truncate text-xs text-muted-foreground">
            {store.area}, {tCities(store.city)}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
            <Star className="size-3 fill-primary text-primary" />
            <span className="font-semibold text-foreground">{store.rating}</span>
            <span>({store.reviews})</span>
            <span aria-hidden="true">·</span>
            <span>{t("fromCentre", { distance })}</span>
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className="-me-1 -mt-1 rounded-full p-1 text-muted-foreground hover:bg-black/5"
          >
            <X className="size-4" />
          </button>
        )}
      </header>

      <p
        className={cn(
          "mt-3 inline-flex items-center gap-1.5 self-start rounded-full px-2.5 py-1 text-xs font-semibold",
          store.open
            ? "bg-[rgba(27,107,74,0.08)] text-[#1B6B4A]"
            : "bg-black/5 text-muted-foreground",
        )}
      >
        <span
          className={cn(
            "size-1.5 rounded-full",
            store.open ? "bg-[#1B6B4A]" : "bg-muted-foreground",
          )}
        />
        {store.open
          ? t("openUntil", { time: formatHour(store.closesAt, locale) })
          : t("closed")}
      </p>

      <p className="mt-2 text-xs text-muted-foreground">
        {t("replies", { minutes: store.replyMinutes, kept: store.offersKept })}
      </p>

      <dl className="mt-3 grid grid-cols-3 gap-2">
        {store.rates.map((rate) => (
          <div key={rate.karat} className="rounded-lg bg-[#F5EFE0] px-2 py-1.5">
            <dt className="text-[10px] font-bold text-[#A8893A]">{rate.karat}</dt>
            <dd className="text-xs font-bold">
              <Price value={rate.price} mock digits={0} />
              {t("perGram")}
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-3 text-xs text-muted-foreground">
        {t("listings", { count: store.listings })}
      </p>
      <ul className="mt-2 flex gap-2 overflow-x-auto pb-1">
        {store.preview.map((item, i) => (
          <li key={i} className="w-24 shrink-0">
            <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
              <Image
                src={item.image}
                alt=""
                fill
                sizes="96px"
                className="object-cover"
              />
              {item.status && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-[10px] font-bold uppercase tracking-widest text-white">
                  {t(item.status)}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs font-semibold">
              <Price value={item.price} mock digits={0} />
            </p>
          </li>
        ))}
      </ul>

      <Link
        href={`/store/${store.slug}`}
        className="mt-3 rounded-lg bg-[#1B6B4A] py-2.5 text-center text-sm font-bold text-white hover:bg-[#165a3e]"
      >
        {t("viewStore")}
      </Link>

      <div className="mt-2 flex flex-wrap gap-2">
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${store.lat},${store.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className={actionClass}
        >
          <Navigation className="size-3.5" />
          {t("directions")}
        </a>
        <a href={`tel:${store.phone}`} className={actionClass}>
          <Phone className="size-3.5" />
          {t("call")}
        </a>
        {store.whatsapp && (
          <a
            href={`https://wa.me/${store.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className={actionClass}
          >
            <MessageCircle className="size-3.5" />
            {t("whatsapp")}
          </a>
        )}
      </div>
    </article>
  );
}
