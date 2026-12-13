"use server";

export type AlertFrequency = "instant" | "daily" | "weekly";

export type SavedSearchInput = {
  name: string;
  // The browse URL's query string: the filters to match
  query: string;
  frequency: AlertFrequency;
};

// TODO: the API has no saved-search endpoint yet, so NOTHING IS STORED and no
// alert is sent. Send `input` to it here once it exists
export async function createSavedSearch(
  input: SavedSearchInput,
): Promise<{ ok: boolean }> {
  return { ok: Boolean(input.name.trim()) };
}
