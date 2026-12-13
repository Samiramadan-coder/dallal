import { getTranslations } from "next-intl/server";
import { CirclePause } from "lucide-react";

// The store is paused or suspended: nothing to buy for now
export default async function UnavailableNotice({ name }: { name: string }) {
  const t = await getTranslations("ListingPage.unavailable");

  return (
    <section className="flex flex-col items-center rounded-2xl border border-dashed border-[#e2d9c6] bg-white/70 px-6 py-8 text-center">
      <CirclePause className="size-8 text-[#C9A24D]" aria-hidden />
      <h2 className="mt-3 text-xl font-bold">{t("title")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("body", { name })}</p>
    </section>
  );
}
