import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/server-navigation";
import { OPEN_STORE_HREF } from "@/lib/store-application";

// The application's status (timeline, requested documents) is shown at the
// top of /store/open; this path only keeps old links and the spec's URL working
export default async function Page() {
  return redirect({ href: OPEN_STORE_HREF, locale: await getLocale() });
}
