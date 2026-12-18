import type { ReactNode } from "react";

// A label above its control and the API's error under it
export default function ContactField({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label id={`${id}-label`} htmlFor={id} className="mb-1.5 block text-sm font-semibold text-foreground">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export const contactControlClass =
  "w-full rounded-xl border border-[#dbe7e1] bg-white px-4 text-sm text-foreground shadow-none placeholder:text-[#a9a99f] focus-visible:border-[#1B6B4A] focus-visible:ring-[#1B6B4A]/15 aria-invalid:border-destructive";
