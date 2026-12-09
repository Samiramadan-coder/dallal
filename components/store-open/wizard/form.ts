import { useFormContext, useWatch } from "react-hook-form";

import type {
  StoreApplicationField,
  StoreApplicationValues,
} from "@/lib/store-application";

// The wizard's shared form, given by ApplicationWizard's FormProvider

export type Category = { key: string; name: string };

export function useApplicationForm() {
  return useFormContext<StoreApplicationValues>();
}

// Every value; re-renders on each change
export function useApplicationValues() {
  const { control } = useApplicationForm();
  return useWatch({ control }) as StoreApplicationValues;
}

// Selects, chips and checkboxes never blur, so "onTouched" would leave
// an error from Continue on screen after the user fixes it
export function useChangeAndRevalidate() {
  const {
    trigger,
    formState: { errors },
  } = useApplicationForm();

  return function changeAndRevalidate<T>(
    name: StoreApplicationField,
    onChange: (value: T) => void,
  ) {
    return (value: T) => {
      onChange(value);
      if (errors[name]) void trigger(name);
    };
  };
}
