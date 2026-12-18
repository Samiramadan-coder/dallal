"use client";

import { useEffect, useRef, useTransition } from "react";
import { useTranslations } from "next-intl";
import {
  BellRing,
  ChartColumn,
  Bell,
  BookmarkCheck,
  Coins,
  CreditCard,
  Flag,
  HandCoins,
  LayoutGrid,
  Landmark,
  LifeBuoy,
  LogOut,
  MessageSquare,
  Settings,
  Star,
  Store,
  Tag,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "@/lib/auth";
import { useUser } from "@/providers/user-data";
import { Link, usePathname } from "@/i18n/navigation";
import { ACCOUNT_SECTIONS, type AccountSection } from "@/constants/account";
import { DASHBOARD_SECTIONS } from "@/constants/dashboard";
import { hasRole } from "@/types/my-store";
import type { AccountMode } from "@/hooks/use-account-mode";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Spinner } from "../ui/spinner";
import StorePicker from "./store-picker";

// By section key, for both modes
const ICONS: Record<string, LucideIcon> = {
  overview: LayoutGrid,
  saved: BookmarkCheck,
  alerts: BellRing,
  offers: HandCoins,
  sellRequests: Coins,
  reports: Flag,
  messages: MessageSquare,
  reviews: Star,
  notifications: Bell,
  support: LifeBuoy,
  portfolio: Landmark,
  listings: Tag,
  profile: User,
  settings: Settings,
  billing: CreditCard,
  store: Store,
  team: Users,
  analytics: ChartColumn,
};

// What the sidebar shows in each mode: the person or their store
function useSidebar(mode: AccountMode) {
  const t = useTranslations("Account");
  const tNav = useTranslations(mode === "store" ? "Dashboard" : "Account");
  const { user } = useUser();
  const store = mode === "store" ? (user?.store ?? null) : null;
  const sections: readonly AccountSection[] =
    mode === "store"
      ? DASHBOARD_SECTIONS.filter((item) => hasRole(store?.role, item.roles))
      : ACCOUNT_SECTIONS;

  return {
    t,
    sections,
    // The first section is the area's home: only active on its own page
    home: sections[0].href,
    label: (key: string) => tNav(`nav.${key}`),
    badge: (item: AccountSection) => {
      if (!item.unread) return 0;
      const counts = mode === "store" ? user?.store_unread_counts : user?.unread_counts;
      return counts?.[item.unread] ?? 0;
    },
    identity: store
      ? {
          name: store.name,
          image: store.logo_url,
          type: t("accountType.shop"),
        }
      : {
          name: user?.name ?? "",
          image: user?.avatar_url ?? null,
          type: t("accountType.individual"),
        },
  };
}

function isActive(pathname: string, href: string, home: string) {
  if (href === home) return pathname === home;
  return pathname === href || pathname.startsWith(`${href}/`);
}

// Desktop: full-height column. Mobile: see AccountMobileNav. "store" is
// only rendered under /dashboard, which makes sure the user owns a store
export default function AccountSidebar({ mode }: { mode: AccountMode }) {
  const { t, sections, home, label, badge, identity } = useSidebar(mode);
  const pathname = usePathname();
  const [loading, startTransition] = useTransition();

  return (
    // top-40 = header (120px) + 40px gap; the height leaves the same gap below
    <aside className="hidden lg:flex w-64 shrink-0 flex-col overflow-hidden rounded-2xl bg-background text-card-foreground sticky top-40 h-[calc(100vh-200px)] min-h-120">
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/6">
        <Avatar className="size-12 ring-2 ring-primary/40">
          <AvatarImage src={identity.image ?? undefined} alt={identity.name} />
          <AvatarFallback className="bg-secondary text-card-foreground font-semibold">
            {identity.name[0] ?? "U"}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="text-sm font-bold truncate">{identity.name}</p>
          <p className="text-[10px] font-bold tracking-[0.08em] rtl:tracking-normal uppercase text-primary mt-0.5">
            {identity.type}
          </p>
        </div>
      </div>

      {mode === "store" && (
        <StorePicker
          className="px-5 pt-4"
          triggerClassName="border-white/10 bg-white/5 text-card-foreground"
        />
      )}

      <nav className="flex-1 overflow-y-auto py-3">
        <ul>
          {sections.map((item) => {
            const Icon = ICONS[item.key];
            const active = isActive(pathname, item.href, home);
            const count = badge(item);
            return (
              <li key={item.key}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 px-5 h-10 text-sm font-medium border-s-2 border-transparent text-card-foreground/75 hover:text-card-foreground hover:bg-white/4",
                    active &&
                      "text-primary bg-white/5 border-primary hover:text-primary",
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="flex-1 truncate">{label(item.key)}</span>
                  {count ? (
                    <span className="grid place-items-center size-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                      {count}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-white/6 px-5 py-4">
        <button
          type="button"
          onClick={() => startTransition(() => signOut())}
          disabled={loading}
          className="flex items-center gap-2 text-xs text-card-foreground/60 hover:text-card-foreground disabled:opacity-60"
        >
          {loading ? (
            <Spinner className="size-3.5" />
          ) : (
            <LogOut className="size-3.5 rtl:rotate-180" />
          )}
          {t("signOut")}
        </button>
      </div>
    </aside>
  );
}

// Below lg the sidebar collapses into a scrollable strip above the content
export function AccountMobileNav({ mode }: { mode: AccountMode }) {
  const { sections, home, label, badge } = useSidebar(mode);
  const pathname = usePathname();
  const strip = useRef<HTMLUListElement>(null);

  // Bring the current section into view: most of the strip is off-screen
  useEffect(() => {
    strip.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [pathname]);

  return (
    <>
      {mode === "store" && (
        <StorePicker
          className="lg:hidden mb-4"
          triggerClassName="border-[#ebe4d6] bg-white text-foreground"
        />
      )}
      <nav className="lg:hidden -mx-4 sm:-mx-5 mb-6 overflow-x-auto scrollbar-none">
        <ul ref={strip} className="flex gap-2 px-4 sm:px-5 w-max">
          {sections.map((item) => {
            const Icon = ICONS[item.key];
            const active = isActive(pathname, item.href, home);
            const count = badge(item);
            return (
              <li key={item.key}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2 h-9 px-3.5 rounded-full border text-[13px] font-medium whitespace-nowrap",
                    active
                      ? "bg-background text-primary border-background"
                      : "bg-white text-foreground border-[#ebe4d6] hover:border-primary/50",
                  )}
                >
                  <Icon className="size-3.5" />
                  {label(item.key)}
                  {count ? (
                    <span className="grid place-items-center size-4.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                      {count}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
