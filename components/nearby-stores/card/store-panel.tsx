"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";

import { loadMapCard } from "@/lib/map-actions";
import type { MapCard } from "@/types/map";
import CardActions from "./card-actions";
import CardGoldPrices from "./card-gold-prices";
import CardHeader from "./card-header";
import CardProducts from "./card-products";
import CardStats from "./card-stats";
import Pulse from "@/components/motion/pulse";

type State =
  | { status: "loading" }
  | { status: "gone" }
  | { status: "error"; message: string }
  | { status: "ready"; card: MapCard };

// The card of the tapped pin. Give it key={branchId}, so it starts loading anew
export default function StorePanel({
  branchId,
  withLocation,
  onClose,
  onDirections,
}: {
  branchId: number;
  withLocation: boolean;
  onClose: () => void;
  onDirections: () => void;
}) {
  const t = useTranslations("NearbyStores.card");
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let current = true;
    loadMapCard(branchId, withLocation).then((result) => {
      if (!current) return;
      if (!result.ok) setState({ status: "error", message: result.message });
      else if (!result.data) setState({ status: "gone" });
      else setState({ status: "ready", card: result.data });
    });
    return () => {
      current = false;
    };
  }, [branchId, withLocation]);

  return (
    <article
      aria-busy={state.status === "loading"}
      className="relative rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white p-4 text-foreground shadow-xl"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={t("close")}
        className="absolute end-2 top-2 rounded-full p-1 text-muted-foreground hover:bg-black/5"
      >
        <X className="size-4" />
      </button>

      {state.status === "loading" && (
        <Pulse className="space-y-3">
          <div className="flex gap-3">
            <div className="size-12 rounded-full bg-[#F0EBE0]" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-4 w-2/3 rounded bg-[#F0EBE0]" />
              <div className="h-3 w-1/2 rounded bg-[#F0EBE0]" />
            </div>
          </div>
          <div className="h-16 rounded-lg bg-[#F0EBE0]" />
          <div className="h-24 rounded-lg bg-[#F0EBE0]" />
        </Pulse>
      )}
      {(state.status === "gone" || state.status === "error") && (
        <p role="status" className="pe-6 text-sm text-muted-foreground">
          {state.status === "gone" ? t("notOnMap") : state.message}
        </p>
      )}
      {state.status === "ready" && (
        <>
          <CardHeader branch={state.card.branch} store={state.card.store} />
          <CardStats store={state.card.store} />
          <CardGoldPrices prices={state.card.gold_prices} />
          <CardProducts
            storeId={state.card.store.id}
            products={state.card.products}
            total={state.card.listings_total}
          />
          <CardActions
            store={state.card.store}
            actions={state.card.actions}
            onDirections={onDirections}
          />
        </>
      )}
    </article>
  );
}
