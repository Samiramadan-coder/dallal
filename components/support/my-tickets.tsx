import { getLocale, getTranslations } from "next-intl/server";

import AccountLoadError from "@/components/account/load-error";
import { headingFont } from "@/constants/marketplace";
import { SUPPORT_TICKETS_HREF } from "@/constants/support";
import { Link } from "@/i18n/navigation";
import { getMyTickets } from "@/lib/api/support";
import { SIGN_IN_PATH } from "@/lib/auth-routes";
import { getCurrentUser } from "@/lib/session";
import { cn } from "@/lib/utils";
import TicketList from "./ticket-list";

const SHOWN = 5;

// The user's latest tickets; a sign-in prompt for guests (never sample data)
export default async function MyTickets() {
  const [locale, t, user] = await Promise.all([
    getLocale(),
    getTranslations("Support.tickets"),
    getCurrentUser(),
  ]);
  const tickets = user ? await getMyTickets({}) : null;

  return (
    <section aria-labelledby="support-tickets" className="mt-12">
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 id="support-tickets" className={cn(headingFont(locale), "text-2xl font-bold text-foreground")}>
          {t("title")}
        </h2>
        {tickets && tickets.meta.total > SHOWN && (
          <Link href={SUPPORT_TICKETS_HREF} className="text-sm font-bold text-[#1B6B4A] hover:underline">
            {t("viewAll")}
          </Link>
        )}
      </div>

      {!user ? (
        <p className="rounded-xl border border-[#e8e1d3] bg-white px-5 py-4 text-sm text-muted-foreground">
          {t("signIn")}{" "}
          <Link href={SIGN_IN_PATH} className="font-bold text-[#1B6B4A] hover:underline">
            {t("signInLink")}
          </Link>
        </p>
      ) : !tickets ? (
        <AccountLoadError message={t("loadError")} />
      ) : tickets.data.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#e2d9c6] bg-white/60 px-5 py-6 text-center text-sm text-muted-foreground">
          {t("empty")}
        </p>
      ) : (
        <TicketList tickets={tickets.data.slice(0, SHOWN)} />
      )}
    </section>
  );
}
