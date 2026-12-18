import { Sparkles } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import type { Boost } from "@/types/boost";

// A listing's running boost and when it ends (a Bump is applied at once and
// has no end to show)
export default async function BoostBadge({ boost }: { boost: Boost }) {
  const [t, format] = await Promise.all([getTranslations("Boost"), getFormatter()]);
  const ends = boost.ends_at && boost.type !== "bump" ? new Date(boost.ends_at) : null;

  return (
    <p className="mt-3 flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2 text-xs font-semibold text-[#6B5418]">
      <Sparkles className="size-3.5 shrink-0" aria-hidden />
      <span>
        {boost.type_label}
        {ends && ` · ${t("until", { date: format.dateTime(ends, { dateStyle: "medium" }) })}`}
        {boost.expiring && ` · ${t("expiring")}`}
      </span>
    </p>
  );
}
