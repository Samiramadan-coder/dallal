"use client";

import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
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

type Column = {
  key: string;
  name: string;
  style: ColumnStyle;
  cta: { label: string; href: string };
};

export default function CompareTable({ plans }: { plans: Plan[] }) {
  const locale = useLocale();
  const t = useTranslations("Packages");
  const font = headingFont(locale);
  const copy = usePlanCopy();

  const columns: Column[] = [
    {
      key: "personal",
      name: t("plans.personal.name"),
      style: PERSONAL_STYLE,
      cta: { label: t("compare.signUp"), href: "/auth" },
    },
    ...plans.map((plan) => ({
      key: plan.key,
      name: copy.name(plan),
      style: planStyle(plan.key),
      cta: { label: copy.cta(plan), href: "/store/open" },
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

        <div className="overflow-x-auto">
          <table className="w-full min-w-160 border-collapse">
            <thead>
              <tr className="border-b-2 border-[rgba(27,107,74,0.12)]">
                <th className="w-48 py-4 pe-6 text-start text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  {t("compare.feature")}
                </th>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={cn(
                      "w-40 px-4 py-4 text-center",
                      col.style.highlight && cn(HIGHLIGHT_BG, "rounded-t-xl"),
                    )}
                  >
                    <span
                      className={cn(font, "inline-block text-base font-bold")}
                      style={{ color: col.style.color }}
                    >
                      {col.name}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {features.map((row, i) => (
                <tr
                  key={row.feature}
                  className={cn(
                    "border-b border-[rgba(27,107,74,0.07)] transition-colors hover:bg-[rgba(27,107,74,0.025)]",
                    i % 2 === 1 && "bg-card-foreground/50",
                  )}
                >
                  <td className="py-3.5 pe-6 text-sm font-medium text-[#4A4840]">
                    {t(`features.${row.feature}`)}
                  </td>
                  <CompareCell value={row.personal} style={PERSONAL_STYLE} />
                  {plans.map((plan) => (
                    <CompareCell
                      key={plan.key}
                      value={row.plan(plan)}
                      style={planStyle(plan.key)}
                    />
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[rgba(27,107,74,0.12)]">
                <td className="py-5" />
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      "px-4 py-5",
                      col.style.highlight && cn(HIGHLIGHT_BG, "rounded-b-xl"),
                    )}
                  >
                    <Link
                      href={col.cta.href}
                      className={cn(
                        "block rounded-lg py-2.5 text-center text-xs font-bold tracking-wide transition-all duration-200",
                        col.style.highlight
                          ? "bg-primary text-background hover:bg-[#E8D5A0]"
                          : "border border-[rgba(27,107,74,0.25)] text-[#1B6B4A] hover:bg-[rgba(27,107,74,0.05)]",
                      )}
                    >
                      {col.cta.label}
                    </Link>
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  );
}
