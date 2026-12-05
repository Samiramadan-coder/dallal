"use client";

import { useRouter } from "@/i18n/navigation";

import { useKycStatusPolling } from "./use-kyc-status-polling";

// An admin decides within hours, not seconds: a slow poll is enough
const POLL_INTERVAL = 30_000;

// Renders nothing: while the verification is in our team's hands, reloads
// the page once its status changes (approved → redirect, rejected, ...)
export default function KycStatusWatcher() {
  const router = useRouter();
  useKycStatusPolling(true, POLL_INTERVAL, () => router.refresh());
  return null;
}
