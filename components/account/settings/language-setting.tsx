"use client";

import { toast } from "@/lib/toast";
import { Check } from "lucide-react";
import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { updateLocale } from "@/lib/profile";
import { Spinner } from "@/components/ui/spinner";
import { usePathname, useRouter } from "@/i18n/navigation";
import SettingsCard, {
  optionActiveClass,
  optionClass,
  optionIdleClass,
} from "./settings-card";

const LANGUAGES = [
  { locale: "ar", label: "العربية" },
  { locale: "en", label: "English" },
] as const;

// Saves the preferred language on the account (used for emails and
// notifications) and switches the site to it
export default function LanguageSetting() {
  const t = useTranslations("Settings.language");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const choose = (next: "ar" | "en") => {
    if (next === locale || pending) return;

    startTransition(async () => {
      const result = await updateLocale(next);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(result.data.message ?? t("saved"));
      router.replace(pathname, { locale: next });
    });
  };

  return (
    <SettingsCard title={t("title")} description={t("description")}>
      <div
        role="radiogroup"
        aria-label={t("title")}
        className="grid grid-cols-2 gap-3 sm:max-w-sm"
      >
        {LANGUAGES.map((option) => {
          const active = option.locale === locale;
          return (
            <button
              key={option.locale}
              type="button"
              role="radio"
              aria-checked={active}
              lang={option.locale}
              disabled={pending}
              onClick={() => choose(option.locale)}
              className={cn(
                optionClass,
                active ? optionActiveClass : optionIdleClass,
              )}
            >
              {active && !pending && <Check className="size-4" />}
              {pending && !active && <Spinner className="size-4" />}
              {option.label}
            </button>
          );
        })}
      </div>
    </SettingsCard>
  );
}
