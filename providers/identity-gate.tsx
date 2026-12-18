"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

import { isIdVerified, type IdentityReason } from "@/lib/kyc";
import { useUser } from "@/providers/user-data";
import VerifyIdentityDialog from "@/components/shared/verify-identity-dialog";

type IdentityGateContext = {
  // Runs `run` when the user's ID is verified; otherwise opens the
  // verify-identity dialog. Expects a signed-in user. Gated buttons get
  // this through useAuthGate().requireAuth, which signs guests in first
  requireIdentity: (run: () => void, reason?: IdentityReason) => void;
};

const IdentityGateContext = createContext<IdentityGateContext | null>(null);

// One dialog for the whole app (public and account pages)
export function IdentityGateProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<IdentityReason>("default");

  const requireIdentity = useCallback(
    (run: () => void, nextReason: IdentityReason = "default") => {
      if (isIdVerified(user)) {
        run();
        return;
      }
      setReason(nextReason);
      setOpen(true);
    },
    [user],
  );

  return (
    <IdentityGateContext.Provider value={{ requireIdentity }}>
      {children}
      <VerifyIdentityDialog open={open} onOpenChange={setOpen} reason={reason} />
    </IdentityGateContext.Provider>
  );
}

export function useIdentityGate(): IdentityGateContext {
  const context = useContext(IdentityGateContext);
  if (!context) {
    throw new Error("useIdentityGate must be used within IdentityGateProvider");
  }
  return context;
}
