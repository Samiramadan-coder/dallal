import { EyeOff } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { cardClass, labelClass } from "@/components/account/profile/styles";
import { noticeClass } from "@/components/listing-form/styles";
import SellerBadge from "./seller-badge";
import type { SellInboxRequest, SellRequest } from "@/types/sell-request";
import RequestPhoto from "./photo";

type Props =
  | { audience?: "seller"; request: SellRequest }
  | { audience: "store"; request: SellInboxRequest };

// The piece as the stores see it, and what it's worth today
export default async function RequestSummary(props: Props) {
  const { request } = props;
  const t = await getTranslations("Account.sellRequests.detail");
  const details = [
    ...(request.type_name ? [{ key: "type", label: t("type"), value_label: request.type_name }] : []),
    ...request.details,
  ];
  const amounts = [
    { label: t("goldValue"), money: request.estimate },
    { label: t(props.audience === "store" ? "sellerAsked" : "asked"), money: request.expected_price },
  ].filter((item) => item.money);

  return (
    <section className={cardClass}>
      {request.photos.length > 0 && (
        <ul className="mb-6 flex flex-wrap gap-3">
          {request.photos.map((src, index) => (
            <li key={src}>
              <a
                href={src}
                target="_blank"
                rel="noreferrer"
                className="group block rounded-xl ring-[#C9A24D]/0 transition-shadow duration-300 hover:ring-2 hover:ring-[#C9A24D]/40 focus-visible:ring-2 focus-visible:ring-[#C9A24D] focus-visible:outline-none"
              >
                <RequestPhoto src={src} alt={t("photo", { n: index + 1 })} className="size-24 md:size-28" />
              </a>
            </li>
          ))}
        </ul>
      )}

      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
        {details.map((detail) => (
          <div key={detail.key}>
            <dt className={labelClass}>{detail.label}</dt>
            <dd className="mt-1 text-sm font-semibold text-foreground">{detail.value_label}</dd>
          </div>
        ))}
      </dl>
      {request.note && <p className="mt-4 text-sm text-muted-foreground">{request.note}</p>}

      {amounts.length > 0 && (
        <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4 border-t border-[#efe8db] pt-5">
          {amounts.map((item) => (
            <div key={item.label}>
              <dt className={labelClass}>{item.label}</dt>
              <dd className="mt-1 text-xl font-bold text-foreground ltr:font-playfair">{item.money!.formatted}</dd>
            </div>
          ))}
        </dl>
      )}

      {props.audience === "store" ? (
        <div className="mt-4">
          <SellerBadge seller={props.request.seller} />
        </div>
      ) : (
        <>
          {props.request.merchant_hint && (
            <p className={`${noticeClass} mt-4`}>{props.request.merchant_hint}</p>
          )}
          <p className="mt-4 flex gap-2 text-xs text-muted-foreground">
            <EyeOff className="size-4 shrink-0" aria-hidden />
            {t("privacy")}
          </p>
        </>
      )}
    </section>
  );
}
