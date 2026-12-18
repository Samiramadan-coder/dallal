import { getTranslations } from "next-intl/server";

import { isProduction } from "@/lib/env";

// A strip over every page of a non-production build (DH-178). Fixed to the
// bottom: in the flow at the top it pushed the page down 24px, leaving a gap
// under the fixed header (which sits on top of it)
export default async function TestEnvBar() {
  if (isProduction) return null;
  const t = await getTranslations("TestEnv");

  return (
    <div
      role="note"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-100 bg-amber-500 px-4 py-1 text-center text-xs font-semibold text-black"
    >
      {t("message")}
    </div>
  );
}
