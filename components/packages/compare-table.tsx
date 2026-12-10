"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { useUser } from "@/providers/user-data";
import type { CurrentPlan } from "@/lib/plan-change";
import { SIGN_UP_HREF } from "@/lib/auth-routes";
import type { Plan } from "@/types/plans";
import { features } from "@/constants/packages";
import { useLocale, useTranslations } from "next-intl";
import { headingFont } from "@/constants/marketplace";
import CompareCell, {
  HIGHLIGHT_BG,
  PERSONAL_STYLE,
  planStyle,
  type ColumnStyle,
} from "./compare-cell";
import { usePlanCopy } from "./use-plan-copy";
import PlanCta from "./plan-cta";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Column = {
  key: string;
  name: string;
  style: ColumnStyle;
  cta: (className: string) => ReactNode;
};

// current: the signed-in owner's store subscription, for the plan buttons
type Props = { plans: Plan[]; current: CurrentPlan | null };

export default function CompareTable({ plans, current }: Props) {
  const locale = useLocale();
  const t = useTranslations("Packages");
  const font = headingFont(locale);
  const copy = usePlanCopy();
  const { user } = useUser();
  // The table has no cycle toggle: an owner compares on the cycle they pay
  const cycle = current?.cycle ?? "monthly";

  // The free account: guests sign up, individuals already have it, and an
  // owner's store is past it
  const personalCta = (className: string) =>
    !user ? (
      <Link href={SIGN_UP_HREF} className={className}>
        {t("compare.signUp")}
      </Link>
    ) : !user.ownedStore ? (
      <span className={cn(className, "opacity-60")}>{t("planCta.current")}</span>
    ) : null;

  const columns: Column[] = [
    {
      key: "personal",
      name: t("plans.personal.name"),
      style: PERSONAL_STYLE,
      cta: personalCta,
    },
    ...plans.map((plan) => ({
      key: plan.key,
      name: copy.name(plan),
      style: planStyle(plan.key),
      cta: (className: string) => (
        <PlanCta
          plan={plan}
          plans={plans}
          cycle={cycle}
          current={current}
          className={cn(className, "data-current:opacity-60")}
        />
      ),
    })),
  ];

  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-10 text-center">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.25em] text-[#1B6B4A]">
            {t("compare.eyebrow")}
          </p>
          <h2 className={cn(font, "text-balance text-3xl font-bold text-foreground")}>
            {t("compare.title")}
          </h2>
        </div>

        <Table className="min-w-160 border-collapse text-base">
          <TableHeader>
            <TableRow className="border-b-2 border-[rgba(27,107,74,0.12)] hover:bg-transparent">
              <TableHead className="h-auto w-48 px-0 py-4 pe-6 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                {t("compare.feature")}
              </TableHead>
              {columns.map((col) => (
                <TableHead
                  key={col.key}
                  className={cn(
                    "h-auto w-40 px-4 py-4 text-center",
                    col.style.highlight && cn(HIGHLIGHT_BG, "rounded-t-xl"),
                  )}
                >
                  <span
                    className={cn(font, "inline-block text-base font-bold")}
                    style={{ color: col.style.color }}
                  >
                    {col.name}
                  </span>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {features.map((row, i) => (
              <TableRow
                key={row.feature}
                className={cn(
                  "border-[rgba(27,107,74,0.07)] hover:bg-[rgba(27,107,74,0.025)]",
                  i % 2 === 1 && "bg-card-foreground/50",
                )}
              >
                <TableCell className="whitespace-normal px-0 py-3.5 pe-6 text-sm font-medium text-[#4A4840]">
                  {t(`features.${row.feature}`)}
                </TableCell>
                <CompareCell value={row.personal} style={PERSONAL_STYLE} />
                {plans.map((plan) => (
                  <CompareCell
                    key={plan.key}
                    value={row.plan(plan)}
                    style={planStyle(plan.key)}
                  />
                ))}
              </TableRow>
            ))}
          </TableBody>
          <TableFooter className="border-t-0 bg-transparent font-normal">
            <TableRow className="border-t-2 border-b-0 border-[rgba(27,107,74,0.12)] hover:bg-transparent">
              <TableCell className="px-0 py-5" />
              {columns.map((col) => (
                <TableCell
                  key={col.key}
                  className={cn(
                    "px-4 py-5",
                    col.style.highlight && cn(HIGHLIGHT_BG, "rounded-b-xl"),
                  )}
                >
                  {col.cta(
                    cn(
                      "block w-full rounded-lg py-2.5 text-center text-xs font-bold tracking-wide transition-all duration-200",
                      col.style.highlight
                        ? "bg-primary text-background hover:bg-[#E8D5A0]"
                        : "border border-[rgba(27,107,74,0.25)] text-[#1B6B4A] hover:bg-[rgba(27,107,74,0.05)]",
                    ),
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </section>
  );
}
