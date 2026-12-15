"use client";

import { toast } from "@/lib/toast";
import { useLocale } from "next-intl";
import { createContext, useContext, useState, useTransition } from "react";
import { setStoreFollow } from "@/lib/store-follow-actions";
import { useResumeAction } from "@/providers/auth-gate";

type StoreFollow = {
  following: boolean;
  followers: number;
  pending: boolean;
  setFollowing: (follow: boolean) => void;
};

const StoreFollowContext = createContext<StoreFollow | null>(null);

export function useStoreFollow(): StoreFollow {
  const context = useContext(StoreFollowContext);
  if (!context) throw new Error("useStoreFollow needs a StoreFollowProvider");
  return context;
}

// Follow state of the store page, shared by the Follow button and the
// followers count. Optimistic: the UI changes at once and goes back if the
// API refuses
export function StoreFollowProvider({
  storeId,
  slug,
  initialFollowing,
  initialFollowers,
  children,
}: {
  storeId: number;
  slug: string;
  initialFollowing: boolean;
  initialFollowers: number;
  children: React.ReactNode;
}) {
  const [following, setFollowingState] = useState(initialFollowing);
  const [followers, setFollowers] = useState(initialFollowers);
  const [pending, startTransition] = useTransition();

  function setFollowing(follow: boolean) {
    if (follow === following) return;
    const before = { following, followers };
    setFollowingState(follow);
    setFollowers((n) => Math.max(0, n + (follow ? 1 : -1)));

    startTransition(async () => {
      const result = await setStoreFollow(storeId, follow);
      if (!result.ok) {
        setFollowingState(before.following);
        setFollowers(before.followers);
        toast.error(result.message);
      } else if (result.data.followersCount !== null) {
        setFollowers(result.data.followersCount);
      }
    });
  }

  // A guest tapped Follow, then signed in: follow without another tap
  useResumeAction(
    (action) => action.type === "follow-store" && action.storeSlug === slug,
    () => setFollowing(true),
  );

  return (
    <StoreFollowContext.Provider value={{ following, followers, pending, setFollowing }}>
      {children}
    </StoreFollowContext.Provider>
  );
}

// The followers figure in the stats, kept in step with the Follow button
export function FollowersCount() {
  const locale = useLocale();
  const { followers } = useStoreFollow();
  return <>{new Intl.NumberFormat(locale).format(followers)}</>;
}
