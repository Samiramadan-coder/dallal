import type { AccountSection } from "./account";

// Store dashboard: sidebar sections. Keys are under "Dashboard.nav" and
// "Dashboard.pages". Keep in step with storeMenu in constants/account-menu.ts

export const DASHBOARD_SECTIONS: readonly AccountSection[] = [
  { key: "overview", href: "/dashboard" },
  { key: "listings", href: "/dashboard/listings" },
  { key: "offers", href: "/dashboard/offers" },
  { key: "sellRequests", href: "/dashboard/sell-requests" },
  { key: "messages", href: "/dashboard/messages" },
  { key: "billing", href: "/dashboard/billing" },
];
