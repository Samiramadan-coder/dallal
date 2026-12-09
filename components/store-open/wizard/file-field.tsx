"use client";

import type { ComponentProps } from "react";
import { Controller } from "react-hook-form";

import FilePicker from "../file-picker";
import { useApplicationForm } from "./form";

type FileFieldName =
  | "licence"
  | "authorisation_letter"
  | "storefront"
  | "logo"
  | "cover";

type FileFieldProps = { name: FileFieldName } & Omit<
  ComponentProps<typeof FilePicker>,
  "id" | "value" | "onChange" | "error"
>;

// A FilePicker bound to one of the form's file fields
export default function FileField({ name, ...picker }: FileFieldProps) {
  const {
    control,
    clearErrors,
    formState: { errors },
  } = useApplicationForm();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <FilePicker
          {...picker}
          id={name}
          value={field.value}
          onChange={(file) => {
            field.onChange(file);
            // Continue checks a required file again
            clearErrors(name);
          }}
          error={errors[name]?.message}
        />
      )}
    />
  );
}
