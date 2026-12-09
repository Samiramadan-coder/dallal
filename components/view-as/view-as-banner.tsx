import { cookies } from "next/headers";
import { ScanEyeIcon, LogOutIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { AUTH_COOKIE_NAME, VIEW_AS_COOKIE_NAME } from "@/lib/api/auth-cookie";
import { exitViewAs } from "@/lib/view-as";

// Pinned to every page while an admin views a user's account: says
// whose account it is, that nothing can be changed, and how to leave
export default async function ViewAsBanner() {
  const store = await cookies();
  const name = store.get(VIEW_AS_COOKIE_NAME)?.value;
  // The token outlived by its marker (or removed): nothing to show
  if (!name || !store.get(AUTH_COOKIE_NAME)?.value) return null;

  const t = await getTranslations("ViewAs");

  // Pinned to the bottom: the site header is fixed to the top. The spacer
  // keeps the end of every page (the footer) from hiding behind it
  return (
    <>
      <div aria-hidden className="order-last h-14 shrink-0" />
      <div
        role="status"
        className="fixed inset-x-0 bottom-0 z-100 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 bg-primary px-4 py-2.5 text-sm text-primary-foreground shadow-[0_-4px_12px_rgb(0_0_0/0.25)]"
      >
        <span className="flex items-center gap-2 font-semibold">
          <ScanEyeIcon aria-hidden className="size-4 shrink-0" />
          {t("banner", { name })}
        </span>
        <span className="text-primary-foreground/80">{t("readOnly")}</span>
        <form action={exitViewAs}>
          <button
            type="submit"
            className="flex cursor-pointer items-center gap-1.5 rounded-md border border-primary-foreground/30 px-2.5 py-1 text-xs font-semibold transition-colors hover:bg-primary-foreground/10 focus-visible:ring-2 focus-visible:ring-primary-foreground/50 focus-visible:outline-none"
          >
            <LogOutIcon aria-hidden className="size-3.5" />
            {t("exit")}
          </button>
        </form>
      </div>
    </>
  );
}
