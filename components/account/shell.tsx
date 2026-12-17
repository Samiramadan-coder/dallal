import { getCountries } from "@/lib/api/global";
import Header from "@/components/shared/header/header";
import MotionProvider from "@/components/motion/motion-config";
import type { AccountMode } from "@/hooks/use-account-mode";
import AccountSidebar, { AccountMobileNav } from "./sidebar";
import AccountModeSync from "./mode-sync";
import AccountShellFrame from "./shell-frame";

// The frame shared by /account (personal) and /dashboard (store): header,
// sidebar and content. Each area keeps its own URLs; only the sections and
// the identity at the top of the sidebar change
export default async function AccountShell({
  mode,
  children,
}: {
  mode: AccountMode;
  children: React.ReactNode;
}) {
  const countries = await getCountries();

  return (
    <>
      <Header actLikeIsScroll countries={countries} />
      <AccountModeSync mode={mode} />

      {/* mt-30 = header (h-21) + price ticker (h-9) */}
      <div className="mt-30 min-h-[calc(100vh-120px)] bg-card-foreground">
        <AccountShellFrame sidebar={<AccountSidebar mode={mode} />} mobileNav={<AccountMobileNav mode={mode} />}>
          <MotionProvider>{children}</MotionProvider>
        </AccountShellFrame>
      </div>
    </>
  );
}
