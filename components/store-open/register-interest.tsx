"use client";

import { useState } from "react";
import Image from "@/components/reusable/app-image";
import { useTranslations } from "next-intl";

import WaitlistDialog from "@/components/shared/header/lazy-waitlist-dialog";
import type { Country } from "@/types/global";

// Coming-soon countries have no pages yet: a merchant there registers
// interest (the waitlist, type merchant) instead of applying
export default function RegisterInterest({
  countries,
}: {
  countries: Country[];
}) {
  const t = useTranslations("StoreOpen.interest");
  const [country, setCountry] = useState<Country | null>(null);

  if (!countries.length) return null;

  return (
    <section
      aria-labelledby="register-interest"
      className="rounded-2xl border border-[#efe8db] bg-white p-5"
    >
      <h2 id="register-interest" className="font-semibold text-[#1A1A14]">
        {t("title")}
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-[#4A4840]">{t("body")}</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {countries.map((item) => (
          <li key={item.code}>
            <button
              type="button"
              onClick={() => setCountry(item)}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#dbe7e1] px-3.5 text-sm font-semibold text-[#0F4A31] hover:bg-[#f2f7f4]"
            >
              {item.flag && (
                <Image
                  src={item.flag}
                  alt=""
                  width={20}
                  height={14}
                  className="h-3.5 w-5 rounded-xs object-cover"
                />
              )}
              {item.name}
            </button>
          </li>
        ))}
      </ul>

      <WaitlistDialog
        country={country}
        type="merchant"
        onOpenChange={(open) => !open && setCountry(null)}
      />
    </section>
  );
}
