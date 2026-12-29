import type { Metadata } from "next";
import { requireStore } from "@/lib/store-session";
import AccountShell from "@/components/account/shell";
import StoreHiddenBanner from "@/components/dashboard/store-hidden-banner";

// Private pages: keep them out of search results
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Signed-out visitors are sent to sign-in by the proxy (PROTECTED_ROUTES in
// lib/auth-routes.ts); signed-in users without an approved store are sent to
// /store/open here. Each page calls requireStore() too: a layout isn't
// rendered again when moving between its pages
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { store } = await requireStore();

  return (
    <AccountShell mode="store">
      {store.status !== "active" && <StoreHiddenBanner storeName={store.name} />}
      {children}
    </AccountShell>
  );
}
