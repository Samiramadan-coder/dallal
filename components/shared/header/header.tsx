"use client";

import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "../../ui/navigation-menu";

import { cn } from "@/lib/utils";
import { NavLink } from "./nav-link";
import Logo from "../../reusable/logo";
import PriceTicker from "./price-ticker";
import MobileMenu from "./mobile-control";
import MessagesLink from "./messages-link";
import NotificationBell from "./notification-bell";
import { links } from "@/constants/shared";
import { useTranslations } from "next-intl";
import { DesktopControl } from "./desktop-control";
import { useIsScroll } from "@/hook/use-is-scroll";
import { Country } from "@/types/global";

export default function Header({
  actLikeIsScroll,
  countries,
}: {
  actLikeIsScroll?: boolean;
  countries: Country[];
}) {
  const isScroll = useIsScroll(84);
  const t = useTranslations("Navbar");

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 bg-transparent",
        (isScroll || actLikeIsScroll) &&
          "bg-background border-b border-primary/18 shadow-[0_4px_40px_rgba(0,0,0,0.6)]",
      )}
    >
      <div className="container max-w-400 h-21 text-white flex items-center justify-between">
        <div className="shrink-0">
          <Logo />
        </div>

        <nav className="hidden xl:block">
          <NavigationMenu>
            <NavigationMenuList className="gap-3 min-[1440px]:gap-4 2xl:gap-6 rtl:gap-5 rtl:min-[1440px]:gap-7 rtl:2xl:gap-9">
              {links.map((link) => (
                <NavigationMenuItem key={link.href}>
                  <NavigationMenuLink
                    asChild
                    className="hover:bg-transparent focus:bg-transparent data-active:bg-transparent data-active:hover:bg-transparent data-active:focus:bg-transparent"
                  >
                    <NavLink href={link.href}>{t(link.key)}</NavLink>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </nav>

        <div className="hidden xl:block">
          <DesktopControl countries={countries} />
        </div>

        <div className="flex items-center gap-1 xl:hidden">
          <MessagesLink />
          <NotificationBell />
          <MobileMenu countries={countries} />
        </div>
      </div>

      <PriceTicker />
    </header>
  );
}
