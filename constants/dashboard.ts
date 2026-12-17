import { OWNER_ONLY, STORE_EDITORS } from "@/types/my-store";
import type { AccountSection } from "./account";

// Store dashboard: sidebar sections. Keys are under "Dashboard.nav" and
// "Dashboard.pages". Keep in step with storeMenu in constants/account-menu.ts

export const DASHBOARD_SECTIONS: readonly AccountSection[] = [
  { key: "overview", href: "/dashboard" },
  { key: "listings", href: "/dashboard/listings" },
  { key: "offers", href: "/dashboard/offers" },
  { key: "sellRequests", href: "/dashboard/sell-requests" },
  { key: "messages", href: "/dashboard/messages" },
  { key: "reviews", href: "/dashboard/reviews" },
  { key: "store", href: "/dashboard/store", roles: STORE_EDITORS },
  { key: "analytics", href: "/dashboard/analytics", roles: STORE_EDITORS },
  { key: "team", href: "/dashboard/team", roles: STORE_EDITORS },
  { key: "billing", href: "/dashboard/billing", roles: OWNER_ONLY },
];
