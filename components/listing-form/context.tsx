"use client";

import { createContext, useContext } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import type { ListingFormValues } from "@/lib/listing-form/values";
import type { CatalogCategory, CatalogField } from "@/types/catalog";
import type { City } from "@/types/global";
import type { SilverRates } from "@/lib/listing-form/silver-estimate";
import type { Listing, ListingMode } from "@/types/listing";

// What every step needs besides the form values, given by ListingWizard
export type ListingWizardContext = {
  mode: ListingMode;
  // The picked category; null on the first step of a new listing
  category: CatalogCategory | null;
  // Its form fields (see formFields)
  fields: CatalogField[];
  cities: City[];
  // The listing country's currency code ("SAR"): prices are typed in it
  currency: string | null;
  // The saved draft, once there is one (photos need its id)
  listing: Listing | null;
  setListing: (listing: Listing) => void;
  // The store has a usual making charge, which the API uses when none is given
  hasMakingDefault: boolean;
  // Silver's price per gram by purity (store mode); null when unknown
  silverRates: SilverRates | null;
};

const Context = createContext<ListingWizardContext | null>(null);

export const ListingWizardProvider = Context.Provider;

export function useListingWizard(): ListingWizardContext {
  const value = useContext(Context);
  if (!value) throw new Error("useListingWizard must be used inside ListingWizard");
  return value;
}

export function useListingForm() {
  return useFormContext<ListingFormValues>();
}

// Every value; re-renders on each change
export function useListingValues(): ListingFormValues {
  const { control } = useListingForm();
  return useWatch({ control }) as ListingFormValues;
}
