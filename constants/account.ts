import type { StoreRole } from "@/types/my-store";

// Account area: sidebar sections. The overview never shows sample data:
// a feature without an API shows 0 or an empty state

export type AccountSection = {
  // Key under "Account.nav"
  key: string;
  href: string;
  // Unread count from /v1/me shown next to the item
  unread?: "messages" | "notifications";
  // Store dashboard only: the roles that see it (everyone when left out)
  roles?: readonly StoreRole[];
};

export const ACCOUNT_SECTIONS: readonly AccountSection[] = [
  { key: "overview", href: "/account" },
  { key: "saved", href: "/account/saved" },
  { key: "alerts", href: "/account/alerts" },
  { key: "offers", href: "/account/offers" },
  { key: "sellRequests", href: "/account/sell-requests" },
  { key: "reports", href: "/account/reports" },
  { key: "messages", href: "/account/messages", unread: "messages" },
  { key: "notifications", href: "/account/notifications", unread: "notifications" },
  { key: "support", href: "/account/support" },
  { key: "portfolio", href: "/account/portfolio" },
  { key: "listings", href: "/account/listings" },
  { key: "profile", href: "/account/profile" },
  { key: "settings", href: "/account/settings" },
];

