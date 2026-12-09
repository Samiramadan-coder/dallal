// A plan's display name, the same on the packages page and in billing. The
// API returns plan names in English only, so Packages.plans.<key>.name
// overrides it per language. Takes the "Packages" translator, from
// useTranslations or getTranslations
type Translator = { (key: string): string; has(key: string): boolean };

export function planName(t: Translator, key: string, fallback: string): string {
  return t.has(`plans.${key}.name`) ? t(`plans.${key}.name`) : fallback;
}
