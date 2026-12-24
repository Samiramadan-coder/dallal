"use client";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export type FilterTab = { key: string; label: string; href: string; active: boolean };

// The categories that don't fit as tabs. When one of them is picked, the
// trigger shows its name, underlined like an active tab
export default function MoreTabs({ tabs, className }: { tabs: FilterTab[]; className: string }) {
  const t = useTranslations("Notifications");
  const active = tabs.find((tab) => tab.active);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          className,
          // The menu gives focus back on close: no box around the tab then
          "outline-none focus-visible:ring-2 focus-visible:ring-[#1B6B4A]/30",
          active ? "border-[#1B6B4A] text-[#0F4A31]" : "border-transparent text-muted-foreground hover:text-foreground",
        )}
      >
        {active?.label ?? t("more")}
        <ChevronDown className="size-3.5" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-48">
        {tabs.map((tab) => (
          <DropdownMenuItem key={tab.key} asChild>
            <Link
              href={tab.href}
              aria-current={tab.active ? "page" : undefined}
              className={cn("text-sm font-semibold", tab.active && "text-[#0F4A31]")}
            >
              {tab.label}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
