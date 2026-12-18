"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { useTranslations } from "next-intl";

type Selection = {
  // On this page
  ids: number[];
  selected: ReadonlySet<number>;
  toggle: (id: number) => void;
  setAll: (on: boolean) => void;
  clear: () => void;
};

const Context = createContext<Selection | null>(null);

export function useBulkSelection(): Selection {
  const value = useContext(Context);
  if (!value) throw new Error("useBulkSelection must be used inside BulkSelectionProvider");
  return value;
}

// The listings ticked for a bulk action, on the current page only (a new
// page or tab starts empty, because the page renders again)
export function BulkSelectionProvider({ ids, children }: { ids: number[]; children: React.ReactNode }) {
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set());

  const value = useMemo<Selection>(
    () => ({
      ids,
      // Rows that left the page (deleted, filtered out) drop out
      selected: new Set([...selected].filter((id) => ids.includes(id))),
      toggle: (id) =>
        setSelected((current) => {
          const next = new Set(current);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          return next;
        }),
      setAll: (on) => setSelected(on ? new Set(ids) : new Set()),
      clear: () => setSelected(new Set()),
    }),
    [ids, selected],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

const box = "size-4.5 cursor-pointer rounded accent-[#1B6B4A]";

export function SelectCheckbox({ id, label }: { id: number; label: string }) {
  const t = useTranslations("MyListings.bulk");
  const { selected, toggle } = useBulkSelection();
  return (
    <input
      type="checkbox"
      checked={selected.has(id)}
      onChange={() => toggle(id)}
      aria-label={t("select", { title: label })}
      className={box}
    />
  );
}

export function SelectAll() {
  const t = useTranslations("MyListings.bulk");
  const { ids, selected, setAll } = useBulkSelection();
  const all = ids.length > 0 && selected.size === ids.length;
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#4A4840]">
      <input
        type="checkbox"
        checked={all}
        ref={(input) => {
          if (input) input.indeterminate = selected.size > 0 && !all;
        }}
        onChange={() => setAll(!all)}
        className={box}
      />
      {t("selectAll")}
    </label>
  );
}
