"use client";

import type { ReactNode } from "react";

import { usePathname } from "@/i18n/navigation";

// The sidebar and content row. The chat takes the whole width instead: it has
// its own list, so no sidebar beside it (on phones neither the menu bar)
export default function AccountShellFrame({
  sidebar,
  mobileNav,
  children,
}: {
  sidebar: ReactNode;
  mobileNav: ReactNode;
  children: ReactNode;
}) {
  const wide = /\/messages\/?$/.test(usePathname());

  return (
    <div className="container max-w-350 flex items-start gap-8 py-8 lg:py-10">
      {!wide && sidebar}
      <main className="flex-1 min-w-0">
        {!wide && mobileNav}
        {children}
      </main>
    </div>
  );
}
