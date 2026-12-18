import { Search } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export const CHAT_FILTERS = ["all", "unread", "offers", "reserved"] as const;
export type ChatFilter = (typeof CHAT_FILTERS)[number];

// Search and the filter chips on top of the list. Plain links and a GET form:
// they only set ?q= and ?filter=, and the API returns the filtered threads
export default async function ListFilters({
  base,
  filter,
  q,
}: {
  base: string;
  filter: ChatFilter;
  q: string;
}) {
  const t = await getTranslations("Chat");

  const href = (item: ChatFilter) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (item !== "all") params.set("filter", item);
    const query = params.toString();
    return query ? `${base}?${query}` : base;
  };

  return (
    <div className="flex flex-col gap-3 border-b border-[#efe8db] p-4">
      <form role="search" className="relative">
        <Search
          className="pointer-events-none absolute inset-s-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder={t("search")}
          aria-label={t("search")}
          className="h-11 w-full rounded-xl border border-[#e2d9c6] bg-white ps-10 pe-3 text-sm outline-none placeholder:text-muted-foreground focus:border-[#1B6B4A]"
        />
        {filter !== "all" && (
          <input type="hidden" name="filter" value={filter} />
        )}
      </form>
      <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 scrollbar-none">
        {CHAT_FILTERS.map((item) => (
          <li key={item} className="shrink-0">
            <Link
              href={href(item)}
              aria-current={item === filter ? "true" : undefined}
              className={cn(
                "inline-flex h-8 items-center rounded-full px-3 text-xs font-bold whitespace-nowrap",
                item === filter
                  ? "bg-[#1B6B4A] text-white"
                  : "bg-[#efe8d8] text-[#4A4840] hover:bg-[#e7decb]",
              )}
            >
              {t(`filters.${item}`)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
