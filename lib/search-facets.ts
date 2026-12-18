// Reading the search's facets, on the server or in the browser

import type { OptionsFacet, RangeFacet, SearchFacets } from "@/types/search";

function get(facets: SearchFacets, key: string) {
  const facet = facets[key];
  return facet && !Array.isArray(facet) ? facet : undefined;
}

export function optionsFacet(
  facets: SearchFacets,
  key: string,
): OptionsFacet | undefined {
  const facet = get(facets, key);
  return facet && "values" in facet ? facet : undefined;
}

export function rangeFacet(
  facets: SearchFacets,
  key: string,
): RangeFacet | undefined {
  const facet = get(facets, key);
  return facet && !("values" in facet) ? facet : undefined;
}

// Options with their number of matches. Options without any are left out,
// unless picked. Without a facet (no matches at all), every option stays
export function withCounts<T extends { value: string }>(
  options: T[],
  facet: OptionsFacet | undefined,
  selected: string[],
): (T & { count?: number })[] {
  if (!facet) return options;
  const counts = new Map(facet.values.map((v) => [String(v.value), v.count]));

  return options
    .map((option) => ({ ...option, count: counts.get(option.value) ?? 0 }))
    .filter((option) => option.count > 0 || selected.includes(option.value));
}
