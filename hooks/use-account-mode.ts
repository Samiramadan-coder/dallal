"use client";

import { useCallback, useSyncExternalStore } from "react";
import { usePathname } from "@/i18n/navigation";
import { useUser } from "@/providers/user-data";
import {
  PERSONAL_HOME,
  PERSONAL_MENU,
  STORE_HOME,
  storeMenu,
  type AccountMenuItem,
} from "@/constants/account-menu";

export type AccountMode = "personal" | "store";

// The last mode picked in this browser, for pages outside /account and
// /dashboard (home, browse...)
const STORAGE_KEY = "dallal:account-mode";
const CHANGE_EVENT = "dallal:account-mode-change";

function readMode(): AccountMode | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "store" || value === "personal" ? value : null;
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  // Same tab (CHANGE_EVENT) and other tabs (storage)
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function writeAccountMode(mode: AccountMode) {
  try {
    if (localStorage.getItem(STORAGE_KEY) === mode) return;
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Storage blocked: the mode lasts until the next reload
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function isUnder(pathname: string, root: string) {
  return pathname === root || pathname.startsWith(`${root}/`);
}

// The mode a URL belongs to: /dashboard is the store's, /account the
// person's. null for every other page
export function modeOfPath(pathname: string): AccountMode | null {
  if (isUnder(pathname, STORE_HOME)) return "store";
  if (isUnder(pathname, PERSONAL_HOME)) return "personal";
  return null;
}

// Personal or store mode for the header. The URL decides on /account and
// /dashboard; elsewhere it's the last mode picked in this browser, else the
// one /v1/me remembers. Users without a store are always "personal"
export function useAccountMode() {
  const { user } = useUser();
  const pathname = usePathname();
  const stored = useSyncExternalStore(subscribe, readMode, () => null);

  const store = user?.store ?? null;
  const wanted = modeOfPath(pathname) ?? stored ?? user?.active_mode;
  const mode: AccountMode = store && wanted === "store" ? "store" : "personal";
  const items: readonly AccountMenuItem[] =
    mode === "store" && store ? storeMenu(store.id) : PERSONAL_MENU;

  const setMode = useCallback(
    (next: AccountMode) => writeAccountMode(next),
    [],
  );

  return { mode, setMode, store, items };
}
