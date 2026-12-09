import { getFormatter, getTranslations } from "next-intl/server";
import { Download } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { InvoicesPage } from "@/types/billing";

const PAGER = "rounded-lg border border-[#e2d9c6] px-3 py-1.5 font-semibold hover:bg-[#F5F0E8]";

// The owner's invoices, newest first, with a PDF each. The PDF goes
// through /api/invoices/{id}/pdf, which adds the token the API wants
export default async function InvoicesTable({ page }: { page: InvoicesPage }) {
  const [t, format] = await Promise.all([
    getTranslations("Dashboard.billing.invoices"),
    getFormatter(),
  ]);
  const { current_page: current, last_page: last } = page.meta;

  return (
    <section className="rounded-2xl border border-[#e2d9c6] bg-white p-6">
      <h2 className="text-lg font-bold text-foreground">{t("title")}</h2>
      {page.data.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="text-start text-xs uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-[#e2d9c6]">
                <th className="py-2 text-start font-semibold">{t("number")}</th>
                <th className="py-2 text-start font-semibold">{t("date")}</th>
                <th className="py-2 text-start font-semibold">{t("item")}</th>
                <th className="py-2 text-start font-semibold">{t("total")}</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2d9c6]">
              {page.data.map((inv) => (
                <tr key={inv.id}>
                  <td className="py-3 font-semibold text-foreground" dir="ltr">{inv.number}</td>
                  <td className="py-3 text-muted-foreground">
                    {format.dateTime(new Date(inv.issued_at), { dateStyle: "medium" })}
                  </td>
                  <td className="py-3 text-muted-foreground">
                    {format.list(inv.lines.map((l) => l.description))}
                  </td>
                  <td className="py-3 font-semibold text-foreground">{inv.total.formatted}</td>
                  <td className="py-3 text-end">
                    {/* A file download, not a page: a plain link */}
                    <a
                      href={`/api/invoices/${inv.id}/pdf`}
                      download
                      className="inline-flex items-center gap-1.5 font-semibold text-[#1B6B4A] hover:underline"
                    >
                      <Download className="size-4" />
                      {t("download")}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {last > 1 && (
        <nav aria-label={t("pages")} className="mt-4 flex items-center justify-between text-sm">
          {current > 1 ? (
            <Link href={`/dashboard/billing?page=${current - 1}`} className={PAGER}>{t("prev")}</Link>
          ) : <span />}
          <span className="text-muted-foreground">{t("pageOf", { current, last })}</span>
          {current < last ? (
            <Link href={`/dashboard/billing?page=${current + 1}`} className={PAGER}>{t("next")}</Link>
          ) : <span />}
        </nav>
      )}
    </section>
  );
}
