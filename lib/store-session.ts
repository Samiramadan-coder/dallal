import "server-only";

import { getLocale } from "next-intl/server";

import { getCurrentUser } from "@/lib/session";
import { redirect } from "@/i18n/server-navigation";
import { OPEN_STORE_HREF } from "@/lib/store-application";
import { STORE_HOME } from "@/constants/account-menu";
import { hasRole, type StoreRole } from "@/types/my-store";
import type { ActingStore, User } from "@/types/global";

// The signed-in user and the store the dashboard manages (owned or a team
// store). A store only exists once our team approved the application, so
// anyone without one is sent to /store/open, which shows the wizard or the
// application's status. With `roles`, anyone else in the store is sent to
// the dashboard's home (e.g. billing is the owner's).
// The API still checks every store request: this is only the UI
export async function requireStore(
  roles?: readonly StoreRole[],
): Promise<User & { store: ActingStore }> {
  const user = await getCurrentUser();
  const locale = await getLocale();

  if (!user?.store) {
    return redirect({ href: OPEN_STORE_HREF, locale });
  }
  if (!hasRole(user.store.role, roles)) {
    return redirect({ href: STORE_HOME, locale });
  }

  return user as User & { store: ActingStore };
}
