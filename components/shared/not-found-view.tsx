import { getTranslations } from "next-intl/server";
import { SearchX } from "lucide-react";
import { Link } from "@/i18n/navigation";

// The body of the 404 page, in the visitor's language. Used by both
// not-found files: inside a country (with header and footer) and above it
export default async function NotFoundView() {
  const t = await getTranslations("NotFound");

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-card-foreground px-4 pt-30 pb-16">
      <div className="w-full max-w-md rounded-2xl border border-[rgba(27,107,74,0.1)] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-[rgba(217,181,90,0.15)]">
          <SearchX className="size-6 text-[#D9B55A]" aria-hidden />
        </div>
        <p className="mb-1 font-mono text-xs text-muted-foreground">404</p>
        <h1 className="mb-2 text-lg font-bold text-foreground">
          {t("title")}
        </h1>
        <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
          {t("description")}
        </p>
        <div className="flex flex-col justify-center gap-2 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg bg-[#1B6B4A] px-5 py-2.5 text-sm font-semibold text-card-foreground transition-opacity hover:opacity-90"
          >
            {t("home")}
          </Link>
          <Link
            href="/browse"
            className="inline-flex items-center justify-center rounded-lg border border-[rgba(27,107,74,0.2)] px-5 py-2.5 text-sm font-semibold text-[#1B6B4A] transition-colors hover:border-[#1B6B4A]"
          >
            {t("browse")}
          </Link>
        </div>
      </div>
    </div>
  );
}
