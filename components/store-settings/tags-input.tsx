"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { controlClass, labelClass } from "@/components/account/profile/styles";

// A list of short texts (specialities, brands): type one, press Enter
export default function TagsInput({
  id,
  label,
  hint,
  value,
  onChange,
  max = 20,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string[];
  onChange: (next: string[]) => void;
  max?: number;
}) {
  const t = useTranslations("Dashboard.storeSettings.about");
  const [draft, setDraft] = useState("");

  function add() {
    const item = draft.trim();
    if (!item || value.includes(item) || value.length >= max) return;
    onChange([...value, item]);
    setDraft("");
  }

  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {value.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {value.map((item) => (
            <li
              key={item}
              className="inline-flex items-center gap-1 rounded-full bg-[#F5EFE0] py-1 ps-3 pe-1 text-sm"
            >
              {item}
              <button
                type="button"
                aria-label={t("removeItem", { item })}
                onClick={() => onChange(value.filter((v) => v !== item))}
                className="rounded-full p-1 text-muted-foreground hover:bg-black/5 hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-2 flex gap-2">
        <Input
          id={id}
          value={draft}
          maxLength={60}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          className={controlClass}
        />
        <button
          type="button"
          onClick={add}
          disabled={!draft.trim()}
          className="shrink-0 rounded-xl border border-[#dbe7e1] px-4 text-sm font-semibold text-[#1B6B4A] hover:bg-[#f4f8f6] disabled:opacity-50"
        >
          {t("add")}
        </button>
      </div>
      {hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
