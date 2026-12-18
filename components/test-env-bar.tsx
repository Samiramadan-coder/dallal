import { getTranslations } from "next-intl/server";

import { isProduction } from "@/lib/env";

// A strip above every page of a non-production build (DH-178)
export default async function TestEnvBar() {
  if (isProduction) return null;
  const t = await getTranslations("TestEnv");

  return (
    <div
      role="note"
      className="bg-amber-500 px-4 py-1 text-center text-xs font-semibold text-black"
    >
      {t("message")}
    </div>
  );
}
