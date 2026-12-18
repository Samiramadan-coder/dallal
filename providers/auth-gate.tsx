"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  clearPendingAction,
  identityReason,
  savePendingAction,
  takePendingAction,
  type GateLevel,
  type GatedAction,
} from "@/lib/auth-gate";
import { Country } from "@/types/global";
import { useRouter } from "@/i18n/navigation";
import { useUser } from "@/providers/user-data";
import { useIdentityGate } from "@/providers/identity-gate";
import dynamic from "next/dynamic";

// The forms (and zod, react-hook-form…) load the first time the modal opens,
// not with every page
const AuthGateDialog = dynamic(() => import("@/components/auth/auth-gate-dialog"), {
  ssr: false,
});

// Runs `run` for a signed-in user: straight away for "signIn", after the
// ID check for "id"
function runGated(
  requireIdentity: ReturnType<typeof useIdentityGate>["requireIdentity"],
  action: GatedAction,
  requires: GateLevel,
  run: () => void,
) {
  if (requires === "signIn") run();
  else requireIdentity(run, identityReason(action));
}

type AuthGateContext = {
  // False outside the provider, where there's no modal to open
  enabled: boolean;
  // Runs `run` for a signed-in user with a verified ID; without one it
  // opens the verify-identity dialog. With `requires` "signIn", any
  // signed-in user runs it. For a guest, remembers `action` and opens the
  // sign-up modal; the action resumes (with the same check) after sign-in
  requireAuth: (
    action: GatedAction,
    run: () => void,
    requires?: GateLevel,
  ) => void;
};

const AuthGateContext = createContext<AuthGateContext | null>(null);

export function AuthGateProvider({
  countries,
  defaultCountryId,
  children,
}: {
  countries: Country[];
  defaultCountryId?: number;
  children: ReactNode;
}) {
  const router = useRouter();
  const { user } = useUser();
  const { requireIdentity } = useIdentityGate();
  const [open, setOpen] = useState(false);
  // A new key per opening, so the modal starts on sign-up every time
  const [session, setSession] = useState(0);

  const requireAuth = useCallback(
    (action: GatedAction, run: () => void, requires: GateLevel = "id") => {
      if (user) {
        runGated(requireIdentity, action, requires, run);
        return;
      }
      savePendingAction(action, requires);
      setSession((s) => s + 1);
      setOpen(true);
    },
    [user, requireIdentity],
  );

  // Dismissed without signing in: forget the action
  function handleOpenChange(next: boolean) {
    if (!next) clearPendingAction();
    setOpen(next);
  }

  // The cookie is set; reload the server data so `user` updates, which
  // resumes the pending action (see useResumeAction)
  function handleAuthenticated() {
    setOpen(false);
    router.refresh();
  }

  // Page actions (Sell, Post listing) resume here; others in their component
  useResumeAction(
    (action) => action.type === "navigate",
    (action) => {
      if (action.type === "navigate") router.push(action.href);
    },
  );

  return (
    <AuthGateContext.Provider value={{ enabled: true, requireAuth }}>
      {children}
      {session > 0 && (
        <AuthGateDialog
          key={session}
          open={open}
          onOpenChange={handleOpenChange}
          onAuthenticated={handleAuthenticated}
          countries={countries}
          defaultCountryId={defaultCountryId}
        />
      )}
    </AuthGateContext.Provider>
  );
}

export function useAuthGate(): AuthGateContext {
  const context = useContext(AuthGateContext);
  const { requireIdentity } = useIdentityGate();
  if (context) return context;

  // Outside the provider (e.g. the account and auth pages) there's no
  // sign-up modal, but the ID is still checked (unless "signIn")
  return {
    enabled: false,
    requireAuth: (action, run, requires = "id") =>
      runGated(requireIdentity, action, requires, run),
  };
}

// Runs `run` once the user is signed in (and, unless the action was gated
// with "signIn", their ID is verified), if the
// pending action was started on this page and `matches` it. Each gated
// component resumes its own action
export function useResumeAction(
  matches: (action: GatedAction) => boolean,
  run: (action: GatedAction) => void,
) {
  const { user } = useUser();
  const { requireIdentity } = useIdentityGate();
  const matchesRef = useRef(matches);
  const runRef = useRef(run);
  const requireIdentityRef = useRef(requireIdentity);

  useEffect(() => {
    matchesRef.current = matches;
    runRef.current = run;
    requireIdentityRef.current = requireIdentity;
  });

  useEffect(() => {
    if (!user) return;
    const pending = takePendingAction(matchesRef.current);
    if (!pending) return;
    const { action, requires } = pending;
    runGated(requireIdentityRef.current, action, requires, () =>
      runRef.current(action),
    );
  }, [user]);
}
