import {
  CircleCheck,
  CircleDashed,
  CircleX,
  FileQuestion,
  FileUp,
  Search,
  Send,
  Video,
  type LucideIcon,
} from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";
import type { StoreApplicationEvent } from "@/types/store";

type Tone = "neutral" | "attention" | "success" | "danger";

// An event the API adds later still shows, with its own label
const EVENTS: Record<string, { icon: LucideIcon; tone: Tone }> = {
  submitted: { icon: Send, tone: "neutral" },
  review_started: { icon: Search, tone: "neutral" },
  document_requested: { icon: FileQuestion, tone: "attention" },
  video_call_requested: { icon: Video, tone: "attention" },
  document_uploaded: { icon: FileUp, tone: "neutral" },
  approved: { icon: CircleCheck, tone: "success" },
  rejected: { icon: CircleX, tone: "danger" },
};
const FALLBACK = { icon: CircleDashed, tone: "neutral" as Tone };

const DOT: Record<Tone, string> = {
  neutral: "border-[#cfe3d8] bg-[#eef5f1] text-[#1B6B4A]",
  attention: "border-[#ecd9a8] bg-[#fbf4e2] text-[#8A6A1F]",
  success: "border-[#1B6B4A] bg-[#1B6B4A] text-white",
  danger: "border-[#f0c9c4] bg-[#fdf1ef] text-[#B3261E]",
};

// history[] from the API, oldest first: what happened to the application
// and when (sent, review started, what our team asked for, the decision)
export default async function ApplicationTimeline({
  history,
  pending,
}: {
  history: StoreApplicationEvent[];
  // Still open: shows the decision as the step to come
  pending: boolean;
}) {
  const [t, format] = await Promise.all([
    getTranslations("StoreOpen.timeline"),
    getFormatter(),
  ]);

  return (
    <div className="mt-6">
      <h2 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#8A8678]">
        {t("title")}
      </h2>
      <ol className="mt-3">
        {history.map((item, index) => {
          const { icon: Icon, tone } = EVENTS[item.event] ?? FALLBACK;
          const last = index === history.length - 1 && !pending;
          return (
            <li key={`${item.event}-${item.at}`} className="relative flex gap-3 pb-5 last:pb-0">
              {!last && (
                <span
                  aria-hidden
                  className="absolute start-4 top-9 bottom-1 w-px -translate-x-1/2 bg-[#e6dfcd] rtl:translate-x-1/2"
                />
              )}
              <span
                aria-hidden
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full border",
                  DOT[tone],
                )}
              >
                <Icon className="size-4" />
              </span>
              <div className="min-w-0 flex-1 pt-1">
                <p className="text-sm font-semibold text-[#1A1A14]">{item.label}</p>
                <time dateTime={item.at} className="mt-0.5 block text-xs text-[#8A8678]">
                  {format.dateTime(new Date(item.at), {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </time>
                {item.note && (
                  <p
                    dir="auto"
                    className="mt-2 rounded-lg bg-[#f7f4ee] px-3 py-2 text-sm text-[#4A4840]"
                  >
                    {item.note}
                  </p>
                )}
              </div>
            </li>
          );
        })}

        {pending && (
          <li className="flex gap-3">
            <span
              aria-hidden
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-dashed border-[#d9d3c4] bg-white text-[#b5b0a2]"
            >
              <CircleDashed className="size-4" />
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <p className="text-sm font-semibold text-[#8A8678]">{t("decision")}</p>
              <p className="mt-0.5 text-xs text-[#8A8678]">{t("decisionHint")}</p>
            </div>
          </li>
        )}
      </ol>
    </div>
  );
}
