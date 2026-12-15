import { getTranslations } from "next-intl/server";
import TopicFaq from "../reusable/topic-faq";

// The help center's "verification" questions
export default async function VerificationFaq() {
  const t = await getTranslations("GetVerified.faq");
  return (
    <TopicFaq topic="verification" eyebrow={t("eyebrow")} title={t("title")} />
  );
}
