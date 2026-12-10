import { getTranslations } from "next-intl/server";

// The store's settings couldn't be loaded (API down): never an empty form
// that would look like the store has nothing
export default async function LoadError() {
  const t = await getTranslations("Dashboard.storeSettings");
  return (
    <div role="alert" className="rounded-2xl border border-dashed border-[#e2d9c6] bg-white/60 px-6 py-12 text-center text-sm text-muted-foreground">
      {t("loadError")}
    </div>
  );
}
