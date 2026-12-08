"use client";

import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import { ExternalLink, FlaskConical, QrCode, Smartphone } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { toast } from "sonner";

import { Spinner } from "@/components/ui/spinner";
import { useRouter } from "@/i18n/navigation";
import { finishKycDemo, startKycSession } from "@/lib/kyc-actions";
import { cn } from "@/lib/utils";
import type { IdType, KycDemoOutcome, KycSession } from "@/types/kyc";

import { useKycStatusPolling } from "./use-kyc-status-polling";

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

// While a session is open the user is in front of the provider: answer fast
const POLL_INTERVAL = 5_000;

// The stand-in provider, until Uqudo or Didit is chosen: its session can be
// finished with POST /v1/kyc/demo/{session_id}
const FAKE_PROVIDER = "fake";

const DEMO_OUTCOMES: KycDemoOutcome[] = ["approved", "review", "declined"];

// Bottom of the verify page: starts the provider session on tap, then
// offers the phone (QR) or this computer's camera
export default function VerifyHandoff({
  country,
  idTypes,
  attemptsLeft,
  retryAt,
  retry,
}: {
  country: string;
  // The IDs that can be used now (at least one). More than one (e.g.
  // National ID or Iqama in SA): the user picks theirs
  idTypes: IdType[];
  attemptsLeft: number;
  retryAt: string | null;
  // Rejected / expired / revoked before: "Try again" instead of "Start"
  retry: boolean;
}) {
  const t = useTranslations("Verify");
  const format = useFormatter();
  const [isStarting, startStarting] = useTransition();
  const [isFinishing, startFinishing] = useTransition();
  const [idType, setIdType] = useState(idTypes[0].key);

  const router = useRouter();
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  const session = useMemo(() => parseSession(raw), [raw]);

  // The provider answered: the session is spent, so drop it and reload
  // the page's data (approved → the page redirects; otherwise it shows the
  // new state). Also refreshes the user's kyc_status in the header/profile
  useKycStatusPolling(Boolean(session), POLL_INTERVAL, () => {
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
    startStarting(async () => {
      const result = await startKycSession({ country, id_type: idType });
      if (!result.ok) {
        toast.error(result.message);
        // 409 (under review / info requested) or 429 (no attempts left):
        // the page's state is stale, so show the API's current one
        router.refresh();
        return;
      }
      writeSession(result.data);
    });
  }

  function finishDemo(outcome: KycDemoOutcome) {
    if (!session) return;
    startFinishing(async () => {
      const result = await finishKycDemo({
        sessionId: session.session_id,
        outcome,
      });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      writeSession(null);
      router.refresh();
    });
  }

  if (!session) {
    const noAttempts = attemptsLeft <= 0;

    return (
      <div className="mt-6">
        {idTypes.length > 1 && (
          <div
            role="radiogroup"
            aria-label={t("idType")}
            className="mb-4 grid gap-2 sm:grid-cols-2"
          >
            {idTypes.map((type) => {
              const active = type.key === idType;
              return (
                <button
                  key={type.key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setIdType(type.key)}
                  disabled={isStarting}
                  className={cn(
                    "h-11 cursor-pointer rounded-xl border px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed",
                    active
                      ? "border-[#1B6B4A] bg-[#e8f2ec] text-[#0F4A31]"
                      : "border-[#d9d3c4] bg-white text-[#4A4840] hover:bg-[#f7f4ee]",
                  )}
                >
                  {type.name}
                </button>
              );
            })}
          </div>
        )}
        <button
          type="button"
          onClick={start}
          disabled={isStarting || noAttempts}
          className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F4A31] px-4 text-sm font-bold text-white transition-colors hover:bg-[#145C3C] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isStarting && <Spinner className="size-4" />}
          {retry ? t("retry") : t("start")}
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
    <div className="mt-6 space-y-4">
      <div className="flex flex-col gap-5 rounded-xl border border-[#ecdcae] bg-[#fbf5e6] p-5 sm:flex-row sm:items-center">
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
          {/* The provider's hosted flow, in a new tab: this one keeps
              polling and updates as soon as the provider answers */}
          <a
            href={session.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#d9d3c4] bg-white px-4 text-sm font-semibold text-[#1A1A14] transition-colors hover:bg-[#f7f4ee]"
          >
            {t("phone.useComputer")}
            <ExternalLink className="size-4 rtl:-scale-x-100" aria-hidden />
          </a>
        </div>
      </div>

      <p
        role="status"
        className="flex items-center justify-center gap-2 text-xs text-[#8A8678]"
      >
        <Spinner className="size-3.5" />
        {t("waiting")}
      </p>

      {/* Stand-in provider only: finish the session the way the provider
          would, to try the whole cycle before Uqudo / Didit */}
      {session.provider === FAKE_PROVIDER && (
        <div className="rounded-xl border border-dashed border-[#d9d3c4] p-4">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8A8678]">
            <FlaskConical className="size-3.5" aria-hidden />
            {t("demo.title")}
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {DEMO_OUTCOMES.map((outcome) => (
              <button
                key={outcome}
                type="button"
                onClick={() => finishDemo(outcome)}
                disabled={isFinishing}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-[#d9d3c4] bg-white px-3 text-sm font-semibold text-[#1A1A14] transition-colors hover:bg-[#f7f4ee] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {t(`demo.${outcome}`)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
