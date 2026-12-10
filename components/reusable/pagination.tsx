"use client";

import NextLink from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

const PAGE_PARAM = "page";

// The page numbers shown around the current one; the rest collapse to "…"
function pageWindow(current: number, last: number): (number | null)[] {
  const pages = new Set([1, last, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= last).sort((a, b) => a - b);
  const out: (number | null)[] = [];
  sorted.forEach((page, i) => {
    if (i > 0 && page - sorted[i - 1] > 1) out.push(null);
    out.push(page);
  });
  return out;
}

const item =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-semibold transition-colors";

// Links to the other pages of a list, keeping the URL's other params (page 1
// has no ?page=). Real links, so search engines follow them
export default function Pagination({ page, lastPage }: { page: number; lastPage: number }) {
  const t = useTranslations("Pagination");
  const pathname = usePathname();
  const searchParams = useSearchParams();
  if (lastPage <= 1) return null;

  const href = (target: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (target <= 1) params.delete(PAGE_PARAM);
    else params.set(PAGE_PARAM, String(target));
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  };

  const arrow = (target: number, label: string, Icon: typeof ChevronLeft) =>
    target < 1 || target > lastPage ? (
      <span className={cn(item, "cursor-not-allowed border-[#efe8db] text-[#c9c4b6]")} aria-hidden>
        <Icon className="size-4 rtl:rotate-180" />
      </span>
    ) : (
      <NextLink href={href(target)} aria-label={label} className={cn(item, "border-[#e2d9c6] bg-white hover:bg-[#f7f4ee]")}>
        <Icon className="size-4 rtl:rotate-180" aria-hidden />
      </NextLink>
    );

  return (
    <nav aria-label={t("label")} className="mt-6 flex justify-center">
      <ul className="flex flex-wrap items-center gap-1.5">
        <li>{arrow(page - 1, t("previous"), ChevronLeft)}</li>
        {pageWindow(page, lastPage).map((target, i) => (
          <li key={target ?? `gap-${i}`}>
            {target === null ? (
              <span className="px-1 text-muted-foreground">…</span>
            ) : (
              <NextLink
                href={href(target)}
                aria-current={target === page ? "page" : undefined}
                aria-label={t("page", { page: target })}
                className={cn(
                  item,
                  target === page
                    ? "border-[#1B6B4A] bg-[#1B6B4A] text-white"
                    : "border-[#e2d9c6] bg-white text-[#4A4840] hover:bg-[#f7f4ee]",
                )}
              >
                {target}
              </NextLink>
            )}
          </li>
        ))}
        <li>{arrow(page + 1, t("next"), ChevronRight)}</li>
      </ul>
    </nav>
  );
}
