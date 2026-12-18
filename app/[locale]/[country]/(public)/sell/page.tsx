import Hero from "@/components/sell/hero";
import HowItWorks from "@/components/sell/how-it-works";
import TopicFaq from "@/components/reusable/topic-faq";
import { getTranslations } from "next-intl/server";

export default async function Page() {
  const t = await getTranslations("Sell.faq");

  return (
    <div className="min-h-screen bg-card-foreground">
      <Hero />
      <HowItWorks />
      {/* The help center's "selling" questions */}
      <TopicFaq topic="selling" eyebrow={t("eyebrow")} title={t("title")} />
    </div>
  );
}
