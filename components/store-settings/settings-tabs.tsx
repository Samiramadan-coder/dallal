"use client";

import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const TABS = [
  { key: "profile", href: "/dashboard/store" },
  { key: "branches", href: "/dashboard/store/branches" },
  { key: "pricing", href: "/dashboard/store/pricing" },
] as const;

// The store settings' sections, under the page header
export default function SettingsTabs() {
  const t = useTranslations("Dashboard.storeSettings.tabs");
  const pathname = usePathname();

  return (
    <nav aria-label={t("label")} className="-m-1 overflow-x-auto p-1">
      <ul className="flex w-max gap-2">
        {TABS.map((tab) => {
          const active = pathname === tab.href;
          return (
            <li key={tab.key}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold transition-colors",
                  active
                    ? "bg-[#1B6B4A] text-white"
                    : "bg-white text-foreground ring-1 ring-[rgba(27,107,74,0.15)] hover:text-[#1B6B4A] hover:ring-[#1B6B4A]",
                )}
              >
                {t(tab.key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
