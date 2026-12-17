// Avatar menu items (header and mobile drawer). `key` is under
// "AccountMenu.items". The /account sections live in constants/account.ts

import { OWNER_ONLY, STORE_EDITORS, hasRole, type StoreRole } from "@/types/my-store";

export type AccountMenuItem = {
  key: string;
  href: string;
  // Store menu only: the roles that see it (everyone when left out)
  roles?: readonly StoreRole[];
};

export const PERSONAL_MENU: readonly AccountMenuItem[] = [
  { key: "myAccount", href: "/account" },
  { key: "saved", href: "/account/saved" },
  { key: "myOffers", href: "/account/offers" },
  { key: "searchAlerts", href: "/account/alerts" },
  { key: "mySellRequests", href: "/account/sell-requests" },
  { key: "myListings", href: "/account/listings" },
  { key: "myReports", href: "/account/reports" },
  { key: "settings", href: "/account/settings" },
];

// The menu for the store being managed, as the user's role allows
export function storeMenu(store: { id: number; role: string }): readonly AccountMenuItem[] {
  const items: AccountMenuItem[] = [
    { key: "storeDashboard", href: "/dashboard" },
    { key: "listings", href: "/dashboard/listings" },
    { key: "offersReservations", href: "/dashboard/offers" },
    { key: "sellRequests", href: "/dashboard/sell-requests" },
    { key: "storeMessages", href: "/dashboard/messages" },
    // The page redirects /store/{id} to the store's slug
    { key: "storePage", href: `/store/${store.id}` },
    { key: "storeReviews", href: "/dashboard/reviews" },
    { key: "storeSettings", href: "/dashboard/store", roles: STORE_EDITORS },
    { key: "storeAnalytics", href: "/dashboard/analytics", roles: STORE_EDITORS },
    { key: "storeTeam", href: "/dashboard/team", roles: STORE_EDITORS },
    { key: "planBilling", href: "/dashboard/billing", roles: OWNER_ONLY },
  ];
  return items.filter((item) => hasRole(store.role, item.roles));
}

// Where each mode starts
export const PERSONAL_HOME = "/account";
export const STORE_HOME = "/dashboard";
export const OPEN_STORE_PATH = "/store/open";
