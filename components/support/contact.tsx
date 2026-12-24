import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";

import { headingFont } from "@/constants/marketplace";
import { cn } from "@/lib/utils";
import ContactForm from "./contact-form";

export default async function SupportContact() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Support.contact")]);

  return (
    <section id="contact" aria-labelledby="support-contact" className="mt-14 scroll-mt-28">
      <h2 id="support-contact" className={cn(headingFont(locale), "text-2xl font-bold text-foreground")}>
        {t("title")}
      </h2>
      <p className="mb-5 mt-1 text-sm text-muted-foreground">{t("description")}</p>
      {/* It reads ?ticket= and ?related= (useSearchParams) */}
      <Suspense>
        <ContactForm />
      </Suspense>
    </section>
  );
}
