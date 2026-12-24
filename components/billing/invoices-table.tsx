import { getFormatter, getTranslations } from "next-intl/server";
import { Download } from "lucide-react";
import { supportAboutHref } from "@/constants/support";
import { Link } from "@/i18n/navigation";
import type { InvoicesPage } from "@/types/billing";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const PAGER =
  "rounded-lg border border-[#e2d9c6] px-3 py-1.5 font-semibold hover:bg-[#F5F0E8]";
const HEAD =
  "h-auto px-0 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground";

// The owner's invoices, newest first, with a PDF each. The PDF goes
// through /api/invoices/{id}/pdf, which adds the token the API wants
export default async function InvoicesTable({ page, storeId }: { page: InvoicesPage; storeId: number }) {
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
        <Table containerClassName="mt-4" className="min-w-130">
          <TableHeader>
            <TableRow className="border-[#e2d9c6] hover:bg-transparent">
              <TableHead className={HEAD}>{t("number")}</TableHead>
              <TableHead className={HEAD}>{t("date")}</TableHead>
              <TableHead className={HEAD}>{t("item")}</TableHead>
              <TableHead className={HEAD}>{t("total")}</TableHead>
              <TableHead className="h-auto px-0 py-2" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {page.data.map((inv) => (
              <TableRow key={inv.id} className="border-[#e2d9c6]">
                <TableCell
                  className="px-0 py-3 font-semibold text-foreground"
                  dir="ltr"
                >
                  {inv.number}
                </TableCell>
                <TableCell className="px-0 py-3 text-muted-foreground">
                  {format.dateTime(new Date(inv.issued_at), {
                    dateStyle: "medium",
                  })}
                </TableCell>
                <TableCell className="whitespace-normal px-0 py-3 text-muted-foreground">
                  {format.list(inv.lines.map((l) => l.description))}
                </TableCell>
                <TableCell className="px-0 py-3 font-semibold text-foreground">
                  {inv.total.formatted}
                </TableCell>
                <TableCell className="px-0 py-3 text-end">
                    {/* A file download, not a page: a plain link */}
                    <a
                      href={`/api/invoices/${inv.id}/pdf`}
                      download
                      className="inline-flex items-center gap-1.5 font-semibold text-[#1B6B4A] hover:underline"
                    >
                      <Download className="size-4" />
                      {t("download")}
                    </a>
                    <Link
                      href={supportAboutHref("payments", inv.id, storeId)}
                      className="ms-4 font-semibold text-muted-foreground hover:text-foreground hover:underline"
                    >
                      {t("askSupport")}
                    </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {last > 1 && (
        <nav
          aria-label={t("pages")}
          className="mt-4 flex items-center justify-between text-sm"
        >
          {current > 1 ? (
            <Link
              href={`/dashboard/billing?page=${current - 1}`}
              className={PAGER}
            >
              {t("prev")}
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted-foreground">
            {t("pageOf", { current, last })}
          </span>
          {current < last ? (
            <Link
              href={`/dashboard/billing?page=${current + 1}`}
              className={PAGER}
            >
              {t("next")}
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </section>
  );
}
