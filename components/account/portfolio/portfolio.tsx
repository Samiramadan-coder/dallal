"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertCircle,
  ArrowUpRight,
  Coins,
  Gem,
  Layers,
  Pencil,
  Plus,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/currency";
import { Link } from "@/i18n/navigation";
import { useCurrency } from "@/hook/use-currency";
import type {
  Portfolio as PortfolioData,
  PortfolioItem,
  PortfolioItemType,
  PortfolioTotals,
} from "@/types/portfolio";
import PieceDialog from "./piece-dialog";
import DeletePieceDialog from "./delete-piece-dialog";

const typeIcons: Record<PortfolioItemType, typeof Gem> = {
  jewellery: Gem,
  coin: Coins,
  bullion: Layers,
};

// Whole amounts in the piece's own currency (a portfolio can mix countries)
function useMoney() {
  const locale = useLocale();
  return (amount: number, currency: string) =>
    formatMoney(amount, currency, locale, 0);
}

function Gain({
  amount,
  currency,
  pct,
}: {
  amount: number | null | undefined;
  currency: string;
  pct?: number | null;
}) {
  const money = useMoney();
  // No purchase price: nothing to compare with
  if (amount == null) return <span className="text-muted-foreground">—</span>;
  const up = amount >= 0;
  return (
    <span
      dir="ltr"
      className={cn(
        "whitespace-nowrap text-sm font-semibold",
        up ? "text-[#15803D]" : "text-destructive",
      )}
    >
      {up ? "+" : "-"}
      {money(Math.abs(amount), currency)}
      {pct != null && (
        <span className="ms-1 font-normal opacity-75">
          ({up ? "" : "-"}
          {Math.abs(pct).toFixed(1)}%)
        </span>
      )}
    </span>
  );
}

function AddPieceButton({ className }: { className?: string }) {
  const t = useTranslations("Account.portfolio");
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-background transition-colors hover:bg-[#D8B556]",
          className,
        )}
      >
        <Plus className="size-4" />
        {t("addPiece")}
      </button>
      <PieceDialog open={open} onOpenChange={setOpen} />
    </>
  );
}

function RowActions({ item, name }: { item: PortfolioItem; name: string }) {
  const t = useTranslations("Account.portfolio");
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const iconBtn =
    "inline-flex size-8 items-center justify-center rounded-lg text-[#A39C8C] transition-colors hover:bg-[#F5F0E8] hover:text-foreground";
  return (
    <div className="flex items-center justify-end gap-1">
      <button
        type="button"
        onClick={() => setEditing(true)}
        aria-label={t("edit", { name })}
        className={iconBtn}
      >
        <Pencil className="size-3.5" />
      </button>
      <button
        type="button"
        onClick={() => setDeleting(true)}
        aria-label={t("remove", { name })}
        className={cn(iconBtn, "hover:text-destructive")}
      >
        <Trash2 className="size-3.5" />
      </button>
      <PieceDialog open={editing} onOpenChange={setEditing} item={item} />
      <DeletePieceDialog
        open={deleting}
        onOpenChange={setDeleting}
        id={item.id}
        name={name}
      />

      <Link
        href="/sell"
        className="ms-2 inline-flex items-center gap-1 rounded-lg border border-primary/40 px-3 py-1.5 text-xs font-bold text-foreground transition-colors hover:bg-primary/12"
      >
        {t("sell")}
        <ArrowUpRight className="size-3 rtl:-scale-x-100" />
      </Link>
    </div>
  );
}

function Thumb({ type }: { type: PortfolioItemType }) {
  const Icon = typeIcons[type] ?? Gem;
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#F5F0E8] text-[#B08A2E]">
      <Icon className="size-4.5" />
    </span>
  );
}

function Summary({ totals }: { totals: PortfolioTotals[] }) {
  const t = useTranslations("Account.portfolio");
  const money = useMoney();
  const { currency: browseCurrency } = useCurrency();

  // The browse country's currency leads; other currencies are listed under
  // it, since amounts in different currencies can't be added up
  const main =
    totals.find((x) => x.currency === browseCurrency) ?? totals[0];
  const others = totals.filter((x) => x !== main);
  const up = main.gain.amount >= 0;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-background px-6 py-6 md:px-7">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          background:
            "radial-gradient(ellipse at 85% 50%, var(--primary), transparent 60%)",
        }}
      />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[rgba(245,240,232,0.55)]">
            {t("liveValue")}
          </p>
          <p className="gold-text mt-1 text-4xl font-bold ltr:font-playfair">
            {money(main.current_value.amount, main.currency)}
          </p>
          <p
            className={cn(
              "mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold",
              up ? "text-[#3DAF77]" : "text-[#F87171]",
            )}
          >
            {up ? (
              <TrendingUp className="size-4" />
            ) : (
              <TrendingDown className="size-4" />
            )}
            {t("vsCost", {
              amount: `${up ? "+" : "-"}${money(Math.abs(main.gain.amount), main.currency)}`,
            })}
          </p>
          {others.map((x) => (
            <p
              key={x.currency}
              className="mt-2 text-xs text-[rgba(245,240,232,0.6)]"
            >
              {t("otherCurrency", {
                value: money(x.current_value.amount, x.currency),
                count: x.items,
              })}
            </p>
          ))}
        </div>

        <div className="flex items-center gap-8">
          <dl className="flex gap-8 text-end">
            <div>
              <dt className="text-xs uppercase tracking-wider text-[rgba(245,240,232,0.55)]">
                {t("cost")}
              </dt>
              <dd className="mt-1 text-lg font-bold text-card-foreground ltr:font-playfair">
                {money(main.purchase_price.amount, main.currency)}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-[rgba(245,240,232,0.55)]">
                {t("pieces")}
              </dt>
              <dd className="mt-1 text-lg font-bold text-card-foreground ltr:font-playfair">
                {totals.reduce((sum, x) => sum + x.items, 0)}
              </dd>
            </div>
          </dl>
          <AddPieceButton className="hidden md:inline-flex" />
        </div>
        <AddPieceButton className="md:hidden" />
      </div>
    </div>
  );
}

function Notice({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: typeof Wallet;
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-primary/12 text-primary">
        <Icon className="size-5" />
      </span>
      <p className="mt-4 text-base font-bold text-foreground">{title}</p>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{body}</p>
      {action}
    </div>
  );
}

export default function Portfolio({ data }: { data: PortfolioData | null }) {
  const locale = useLocale();
  const t = useTranslations("Account.portfolio");
  const money = useMoney();

  // API down: say so, don't pretend the portfolio is empty
  if (!data) {
    return (
      <Notice
        icon={AlertCircle}
        title={t("error.title")}
        body={t("error.body")}
      />
    );
  }

  if (data.items.length === 0 || data.totals.length === 0) {
    return (
      <Notice
        icon={Wallet}
        title={t("empty.title")}
        body={t("empty.body")}
        action={<AddPieceButton className="mt-6" />}
      />
    );
  }

  const date = (iso: string | null) =>
    iso
      ? new Date(iso).toLocaleDateString(locale === "ar" ? "ar-AE" : "en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : null;
  // Unnamed pieces go by their type ("Jewellery")
  const title = (item: PortfolioItem) => item.name || item.type_label;
  const weight = (item: PortfolioItem) =>
    t(`units.${item.unit}`, { value: item.weight });
  const cost = (item: PortfolioItem) =>
    item.purchase_price
      ? money(item.purchase_price.amount, item.currency)
      : "—";

  return (
    <div className="space-y-5 md:space-y-6">
      <Summary totals={data.totals} />

      {/* Table from md up */}
      <div className="hidden overflow-hidden rounded-2xl border border-[#efe8db] bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-200 text-sm">
            <thead>
              <tr className="border-b border-[#efe8db] bg-[#FAF8F3] text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <th scope="col" className="px-5 py-3.5 text-start">
                  {t("columns.piece")}
                </th>
                <th scope="col" className="px-3 py-3.5 text-start">
                  {t("columns.karat")}
                </th>
                <th scope="col" className="px-3 py-3.5 text-start">
                  {t("columns.weight")}
                </th>
                <th scope="col" className="px-3 py-3.5 text-start">
                  {t("columns.cost")}
                </th>
                <th scope="col" className="px-3 py-3.5 text-start">
                  {t("columns.liveValue")}
                </th>
                <th scope="col" className="px-3 py-3.5 text-start">
                  {t("columns.gainLoss")}
                </th>
                <th scope="col" className="px-5 py-3.5">
                  <span className="sr-only">{t("columns.actions")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-[#f3eee4] last:border-0"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <Thumb type={item.type} />
                      <div className="min-w-0">
                        <p className="max-w-56 font-semibold text-foreground">
                          {title(item)}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {[item.name && item.type_label, date(item.purchase_date)]
                            .filter(Boolean)
                            .join(" · ") || "—"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-4 font-bold text-[#8B6F2F]">
                    {item.karat}K
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-[#4A4840]">
                    {weight(item)}
                    {item.unit !== "gram" && (
                      <span className="block text-[11px] text-muted-foreground">
                        {t("units.gram", {
                          value: Math.round(item.weight_grams * 100) / 100,
                        })}
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-[#4A4840]">
                    {cost(item)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-base font-bold text-foreground ltr:font-playfair">
                    {item.current_value
                      ? money(item.current_value.amount, item.currency)
                      : "–"}
                  </td>
                  <td className="px-3 py-4">
                    <Gain
                      amount={item.gain?.amount}
                      currency={item.currency}
                      pct={item.gain_pct}
                    />
                  </td>
                  <td className="px-5 py-4">
                    <RowActions item={item} name={title(item)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cards on phones */}
      <ul className="space-y-3 md:hidden">
        {data.items.map((item) => (
          <li
            key={item.id}
            className="rounded-2xl border border-[#efe8db] bg-white p-4"
          >
            <div className="flex items-center gap-3">
              <Thumb type={item.type} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-foreground">{title(item)}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  <span className="font-bold text-[#8B6F2F]">
                    {item.karat}K
                  </span>
                  {" · "}
                  {weight(item)}
                  {item.purchase_date && ` · ${date(item.purchase_date)}`}
                </p>
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-[#f3eee4] pt-3 text-xs">
              <div>
                <dt className="text-muted-foreground">{t("columns.cost")}</dt>
                <dd className="mt-0.5 font-semibold text-[#4A4840]">
                  {cost(item)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">
                  {t("columns.liveValue")}
                </dt>
                <dd className="mt-0.5 font-bold text-foreground">
                  {item.current_value
                    ? money(item.current_value.amount, item.currency)
                    : "–"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">
                  {t("columns.gainLoss")}
                </dt>
                <dd className="mt-0.5">
                  <Gain amount={item.gain?.amount} currency={item.currency} />
                </dd>
              </div>
            </dl>
            <div className="mt-3 border-t border-[#f3eee4] pt-3">
              <RowActions item={item} name={title(item)} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
