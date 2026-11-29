"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  useTransition,
} from "react";
import { QrCode, Smartphone } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { toast } from "sonner";

import { Spinner } from "@/components/ui/spinner";
import { useRouter } from "@/i18n/navigation";
import { startKycSession } from "@/lib/kyc-actions";
import type { KycSession, KycStatus } from "@/types/kyc";

// The open session survives a reload: starting another one would use up
// another attempt. Per tab, and only until it expires
const STORAGE_KEY = "dallal:kyc-session";
const CHANGE_EVENT = "dallal:kyc-session-change";

function readRaw(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeSession(session: KycSession | null) {
  try {
    if (session) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage blocked: the session just won't survive a reload
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

function parseSession(raw: string | null): KycSession | null {
  if (!raw) return null;
  try {
    const session = JSON.parse(raw) as KycSession;
    if (typeof session?.url !== "string") return null;
    if (new Date(session.expires_at).getTime() <= Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

const POLL_INTERVAL = 5_000;

// What tells one status apart from another
function fingerprint(status: KycStatus): string {
  return [status.level, status.status, status.reason, status.verified_at].join(
    "|",
  );
}

// While `active`, polls /api/kyc/status (only while the tab is visible)
// and calls `onChange` once it differs from the first answer: the user
// finished with the provider, here or on their phone
function useKycStatusPolling(active: boolean, onChange: () => void) {
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    if (!active) return;

    let baseline: string | null = null;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function poll() {
      if (stopped || document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/kyc/status", { cache: "no-store" });
        // Signed out (401) or the API is down: stop rather than hammer it
        if (!res.ok) {
          stopped = true;
          return;
        }
        const current = fingerprint((await res.json()) as KycStatus);
        if (baseline === null) baseline = current;
        else if (current !== baseline) {
          stopped = true;
          onChangeRef.current();
          return;
        }
      } catch {
        // Offline for a moment: try again next tick
      }
      if (!stopped) timer = setTimeout(poll, POLL_INTERVAL);
    }

    // Back on the tab (e.g. after the phone): check right away
    function onVisible() {
      if (document.visibilityState !== "visible" || stopped) return;
      clearTimeout(timer);
      poll();
    }

    poll();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [active]);
}

// Bottom of the verify page: starts the provider session on tap, then
// offers the phone (QR) or this computer's camera
export default function VerifyHandoff({
  country,
  idType,
  attemptsLeft,
  retryAt,
}: {
  country: string;
  idType: string;
  attemptsLeft: number;
  retryAt: string | null;
}) {
  const t = useTranslations("Verify");
  const format = useFormatter();
  const [isPending, startTransition] = useTransition();

  const router = useRouter();
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  const session = useMemo(() => parseSession(raw), [raw]);

  // The provider answered: the session is spent, so drop it and reload
  // the page's data (verified → the page redirects; otherwise it shows the
  // new status). Also refreshes the user's kyc_status in the header/profile
  useKycStatusPolling(Boolean(session), () => {
    writeSession(null);
    router.refresh();
  });

  // The provider link dies at expires_at: offer a new start then
  useEffect(() => {
    if (!session) return;
    const ms = new Date(session.expires_at).getTime() - Date.now();
    const timer = setTimeout(() => writeSession(null), Math.max(ms, 0));
    return () => clearTimeout(timer);
  }, [session]);

  function start() {
    startTransition(async () => {
      const result = await startKycSession({ country, id_type: idType });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      writeSession(result.data);
    });
  }

  if (!session) {
    const noAttempts = attemptsLeft <= 0;

    return (
      <div className="mt-6">
        <button
          type="button"
          onClick={start}
          disabled={isPending || noAttempts}
          className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F4A31] px-4 text-sm font-bold text-white transition-colors hover:bg-[#145C3C] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending && <Spinner className="size-4" />}
          {t("start")}
        </button>
        <p className="mt-3 text-center text-xs text-[#8A8678]">
          {noAttempts
            ? retryAt
              ? t("noAttemptsUntil", {
                  date: format.dateTime(new Date(retryAt), {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }),
                })
              : t("noAttempts")
            : t("attemptsLeft", { count: attemptsLeft })}
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 flex flex-col gap-5 rounded-xl border border-[#ecdcae] bg-[#fbf5e6] p-5 sm:flex-row sm:items-center">
      {/* TODO: render session.url as a QR (needs a QR library) */}
      <div
        aria-hidden
        className="flex size-34 shrink-0 items-center justify-center self-center rounded-lg bg-white text-[#0F4A31] sm:self-auto"
      >
        <QrCode className="size-20" strokeWidth={1.25} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-sm font-bold text-[#1A1A14]">
          <Smartphone className="size-4 text-[#C9A24D]" aria-hidden />
          {t("phone.title")}
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-[#4A4840]">
          {t("phone.body")}
        </p>
        {/* The provider's hosted flow, in this tab */}
        <a
          href={session.url}
          className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl border border-[#d9d3c4] bg-white px-4 text-sm font-semibold text-[#1A1A14] transition-colors hover:bg-[#f7f4ee]"
        >
          {t("phone.useComputer")}
        </a>
      </div>
    </div>
  );
}
