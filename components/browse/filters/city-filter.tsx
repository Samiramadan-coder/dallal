import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { useBrowseCountry } from "@/hook/use-currency";
import { useBrowseFilters } from "@/providers/browse-filters";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { inputClass } from "./input-class";
import Section from "./section";

const ALL = "all";

export default function CityFilter() {
  const t = useTranslations("Browse.filters");
  const country = useBrowseCountry();
  const { filters, setFilters, commonFields, cities } = useBrowseFilters();
  // Shows only while the catalog offers it as a filter
  const field = commonFields.find((f) => f.key === "city_id" && f.filterable);

  if (!field || !cities.length) return null;

  const allCities = t("allCities", { country: country?.name ?? "" });

  return (
    <Section title={field.label}>
      <Select
        // Radix items can't use "", so "all" stands for no city
        value={filters.city_id != null ? String(filters.city_id) : ALL}
        onValueChange={(v) =>
          setFilters({ city_id: v === ALL ? null : Number(v) })
        }
      >
        <SelectTrigger
          aria-label={field.label}
          className={cn(inputClass, "data-[size=default]:h-10")}
        >
          {/* Label given directly, so it shows before hydration too */}
          <SelectValue>
            {cities.find((c) => c.id === filters.city_id)?.name ?? allCities}
          </SelectValue>
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value={ALL}>{allCities}</SelectItem>
          {cities.map((city) => (
            <SelectItem key={city.id} value={String(city.id)}>
              {city.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Section>
  );
}
