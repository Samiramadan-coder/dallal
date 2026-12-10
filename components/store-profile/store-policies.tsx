import { getTranslations } from "next-intl/server";

import { POLICY_KEYS, type StorePolicies } from "@/types/store-page";

import { eyebrow } from "./section";

export function hasPolicies(policies: StorePolicies, deliversIn: string | null) {
  return Boolean(deliversIn) || POLICY_KEYS.some((key) => policies[key]);
}

// The policies the store filled in, plus delivery
export default async function StorePolicyList({
  policies,
  deliversIn,
}: {
  policies: StorePolicies;
  // The country's name when the store delivers in it
  deliversIn: string | null;
}) {
  const t = await getTranslations("StoreProfile.policies");
  const items: { key: string; label: string; text: string }[] = POLICY_KEYS.flatMap(
    (key) => {
      const text = policies[key];
      return text ? [{ key, label: t(key), text }] : [];
    },
  );
  if (deliversIn) {
    items.push({
      key: "delivery",
      label: t("delivery"),
      text: t("deliversIn", { country: deliversIn }),
    });
  }

  return (
    <dl className="grid gap-5 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.key}>
          <dt className={eyebrow}>{item.label}</dt>
          <dd className="mt-1 whitespace-pre-line text-sm text-[#2A2A22]">{item.text}</dd>
        </div>
      ))}
    </dl>
  );
}
