"use client";

import { useState } from "react";
import { Flag } from "lucide-react";

import { reportAction } from "@/lib/auth-gate";
import { cn } from "@/lib/utils";
import { useAuthGate, useResumeAction } from "@/providers/auth-gate";
import type { ReportTargetType } from "@/types/report";
import ReportDialog from "./report-dialog";

// A "report" link with its dialog. A guest signs up first (and, by default, verifies
// their ID); the dialog then opens by itself. The listing page has its own
// gating because it shares one bar with the offer dialog
export default function ReportButton({
  targetType,
  targetId,
  label,
  className,
}: {
  targetType: ReportTargetType;
  targetId: number;
  label: string;
  className?: string;
}) {
  const { requireAuth } = useAuthGate();
  const [open, setOpen] = useState(false);
  const action = reportAction(targetType, targetId);

  // The same action: the same type and the same id
  useResumeAction(
    (pending) => JSON.stringify(pending) === JSON.stringify(action),
    () => setOpen(true),
  );

  return (
    <>
      <button
        type="button"
        onClick={() => requireAuth(action, () => setOpen(true))}
        className={cn("inline-flex cursor-pointer items-center gap-1.5 hover:underline", className)}
      >
        <Flag className="size-3.5" aria-hidden />
        {label}
      </button>
      <ReportDialog targetType={targetType} targetId={targetId} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
