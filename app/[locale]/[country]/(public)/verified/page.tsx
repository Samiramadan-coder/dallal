import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/server-navigation";

// The old paid-plans page contradicted the business doc (verification is free)
// and linked to missing pages (DH-169). Send old links and search results to
// the page on how verification works
export default async function Page() {
  return redirect({ href: "/get-verified", locale: await getLocale() });
}
