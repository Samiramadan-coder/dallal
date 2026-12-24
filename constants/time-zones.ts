// Each country's time zone, for times the API sends in UTC (the API's
// countries carry none). The Gulf has no daylight saving
const COUNTRY_TIME_ZONES: Record<string, string> = {
  ae: "Asia/Dubai",
  sa: "Asia/Riyadh",
  kw: "Asia/Kuwait",
  qa: "Asia/Qatar",
  bh: "Asia/Bahrain",
  om: "Asia/Muscat",
};

// undefined for an unknown country: the formatter's default then applies
export function countryTimeZone(country: string | null | undefined): string | undefined {
  return country ? COUNTRY_TIME_ZONES[country.toLowerCase()] : undefined;
}
