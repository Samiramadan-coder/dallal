import { useTranslations } from "next-intl";
import { Info } from "lucide-react";

import type { ChatThread } from "@/types/chat";

// The API doesn't publish the shape of a meeting place or a tip: a string, or
// an object with a name / title / text
function hint(item: unknown): string | null {
  if (typeof item === "string") return item;
  if (item && typeof item === "object") {
    const { name, title, text } = item as Record<string, unknown>;
    const value = name ?? title ?? text;
    return typeof value === "string" ? value : null;
  }
  return null;
}

function list(items: unknown[] | undefined): string[] {
  return (items ?? []).flatMap((item) => hint(item) ?? []);
}

// What both sides should know before they meet: no shipping between
// countries, the goAML duty from AED 55,000, and between two people the
// city's meeting places and safety tips
export default function ThreadNotices({ thread }: { thread: ChatThread }) {
  const t = useTranslations("Chat");
  const notices = thread.notices ?? [];
  const sections = [
    { key: "meetingPlaces" as const, items: list(thread.meeting_places) },
    { key: "safetyTips" as const, items: list(thread.safety_tips) },
  ].filter((section) => section.items.length > 0);

  if (notices.length === 0 && sections.length === 0) return null;

  return (
    <div className="flex flex-col gap-2 border-b border-[#efe8db] bg-[#fbf8f1] px-4 py-3">
      {notices.map((notice) => (
        <p key={notice.code} className="flex items-start gap-2 text-xs leading-relaxed text-[#4A4840]">
          <Info className="mt-0.5 size-3.5 shrink-0 text-[#1B6B4A]" aria-hidden />
          {notice.text}
        </p>
      ))}
      {sections.map(({ key, items }) => (
        <details key={key} className="text-xs text-[#4A4840]">
          <summary className="cursor-pointer font-bold text-[#1B6B4A]">{t(key)}</summary>
          <ul className="mt-1.5 list-disc ps-5 leading-relaxed">
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
