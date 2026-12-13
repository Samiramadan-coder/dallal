import { useTranslations } from "next-intl";

// "850 m" / "7.8 km", saying what it's measured from
export function useDistanceLabel(fromUser: boolean) {
  const t = useTranslations("NearbyStores.card");

  return (km: number) => {
    const distance =
      km < 1
        ? t("meters", { value: Math.round(km * 1000) })
        : t("km", { value: km });
    return fromUser ? t("away", { distance }) : t("fromCentre", { distance });
  };
}
