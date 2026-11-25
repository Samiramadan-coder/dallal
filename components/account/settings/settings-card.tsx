import { cardClass } from "@/components/account/profile/styles";

// Card with the gold-bar heading used across the account pages
export default function SettingsCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cardClass}>
      <div className="flex items-center gap-2.5">
        <span className="h-5 w-1 rounded-full bg-[#C9A24D]" aria-hidden />
        <h2 className="text-lg font-bold text-foreground ltr:font-playfair">
          {title}
        </h2>
      </div>
      {description && (
        <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
      )}
      <div className="mt-5">{children}</div>
    </section>
  );
}

// Pill-style option used by the language and country pickers
export const optionClass =
  "flex h-11 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed";
export const optionActiveClass =
  "border-[#1B6B4A] bg-[#e8f2ec] text-[#1B6B4A]";
export const optionIdleClass =
  "border-[#e5dece] bg-white text-foreground hover:border-[#1B6B4A]/50";
