import { getFormatter, getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";
import type { SupportMessage } from "@/types/support";

// The user's messages on one side, support's replies on the other
export default async function MessageThread({ messages }: { messages: SupportMessage[] }) {
  const [t, format] = await Promise.all([getTranslations("Support.ticket"), getFormatter()]);

  return (
    <ol className="flex flex-col gap-4">
      {messages.map((message) => {
        const mine = message.from === "user";
        return (
          <li key={message.id} className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
            <div
              className={cn(
                "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line break-words",
                mine
                  ? "rounded-ee-md bg-[#0F4A31] text-white"
                  : "rounded-es-md border border-[#efe8db] bg-white text-foreground",
              )}
            >
              {message.body}
            </div>
            <p className="mt-1 px-1 text-[11px] text-muted-foreground">
              {mine ? t("you") : (message.author ?? t("support"))} ·{" "}
              <time dateTime={message.created_at}>
                {format.dateTime(new Date(message.created_at), { dateStyle: "medium", timeStyle: "short" })}
              </time>
            </p>
          </li>
        );
      })}
    </ol>
  );
}
