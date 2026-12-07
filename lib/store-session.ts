import "server-only";

import { getLocale } from "next-intl/server";

import { getCurrentUser } from "@/lib/session";
import { redirect } from "@/i18n/server-navigation";
import { OPEN_STORE_HREF } from "@/lib/store-application";
import type { User, UserStore } from "@/types/global";

// The signed-in store owner, for the /dashboard pages. A store only exists
// once our team approved the application (/v1/me `stores`), so anyone without
// one (no application, or still under review / rejected) is sent to
// /store/open, which shows the wizard or the application's status.
// The API still checks ownership on every store request: this is only the UI
export async function requireStore(): Promise<User & { store: UserStore }> {
  const user = await getCurrentUser();

  if (!user?.store) {
    return redirect({ href: OPEN_STORE_HREF, locale: await getLocale() });
  }

  return user as User & { store: UserStore };
}
