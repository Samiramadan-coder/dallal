import type { Metadata } from "next";
import AccountShell from "@/components/account/shell";

// Private pages: keep them out of search results
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Signed-out visitors are sent to sign-in by the proxy
// (see PROTECTED_ROUTES in lib/auth-routes.ts)
export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AccountShell mode="personal">{children}</AccountShell>;
}
