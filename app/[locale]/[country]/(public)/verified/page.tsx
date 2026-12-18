import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/server-navigation";

// The old paid-plans page contradicted the business doc (verification is free)
// and linked to missing pages (DH-169). Send old links and search results to
// the real verification flow
export default async function Page() {
  return redirect({ href: "/verify", locale: await getLocale() });
}
