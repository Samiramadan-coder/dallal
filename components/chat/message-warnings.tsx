import { TriangleAlert } from "lucide-react";

import type { ChatWarning } from "@/types/chat";

// Only the receiver gets them: contact_details (a phone number or link in
// the first message) and scam_phrase. The text comes from the API
export default function MessageWarnings({ warnings }: { warnings: ChatWarning[] }) {
  if (warnings.length === 0) return null;

  return (
    <ul className="mt-1.5 flex max-w-[85%] flex-col gap-1.5">
      {warnings.map((warning) => (
        <li
          key={warning.code}
          className="flex items-start gap-2 rounded-xl border border-[#e8d9a8] bg-[#fbf5e0] px-3 py-2 text-xs leading-relaxed text-[#6b5413]"
        >
          <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          {warning.text}
        </li>
      ))}
    </ul>
  );
}
