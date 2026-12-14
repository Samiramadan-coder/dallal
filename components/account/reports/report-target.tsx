import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import type { ReportTarget } from "@/types/report";

const titleClass = "mt-2 block truncate text-base font-bold ltr:font-playfair";

// What was reported. Only a listing that is still up has a page to open; a
// message will link to its chat once chat exists
export default async function ReportTargetLine({ target }: { target: ReportTarget }) {
  if (target.type === "listing" && !target.removed) {
    return (
      <Link href={`/listing/${target.id}`} className={`${titleClass} text-foreground hover:underline`}>
        {target.title ?? `${target.type_label} #${target.id}`}
      </Link>
    );
  }

  const t = await getTranslations("Account.reports");

  return (
    <p className={`${titleClass} text-foreground`}>
      {target.title ?? `${target.type_label} #${target.id}`}
      {target.removed && <span className="ms-2 text-xs font-bold text-muted-foreground">{t("removed")}</span>}
    </p>
  );
}
