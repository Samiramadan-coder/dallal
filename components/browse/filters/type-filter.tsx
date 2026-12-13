import { useTranslations } from "next-intl";
import { useBrowseFilters } from "@/providers/browse-filters";
import { optionsFacet, withCounts } from "@/lib/search-facets";
import { TYPE_PARAM } from "@/lib/catalog";
import type { CatalogCategory } from "@/types/catalog";
import CheckboxList from "./checkbox-list";
import Section from "./section";

// The category's sub-types (ring, bracelet…)
export default function TypeFilter({ category }: { category: CatalogCategory }) {
  const t = useTranslations("Browse.filters");
  const { fieldFilters, setFieldFilters, facets } = useBrowseFilters();
  const selected = (fieldFilters[TYPE_PARAM] as string[]) ?? [];

  if (!category.types.length) return null;

  return (
    <Section title={t("type")}>
      <CheckboxList
        options={withCounts(
          category.types.map((type) => ({ value: type.key, label: type.name })),
          optionsFacet(facets, TYPE_PARAM),
          selected,
        )}
        selected={selected}
        // The search takes one type: the last one ticked wins
        onChange={(v) =>
          setFieldFilters({ [TYPE_PARAM]: v?.slice(-1) ?? null })
        }
      />
    </Section>
  );
}
