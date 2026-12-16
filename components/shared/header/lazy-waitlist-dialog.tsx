"use client";

import dynamic from "next/dynamic";
import { useState, type ComponentProps } from "react";
import type WaitlistDialogComponent from "./waitlist-dialog";

const WaitlistDialog = dynamic(() => import("./waitlist-dialog"), { ssr: false });

// The waitlist dialog, loaded (with its forms and zod) the first time it
// opens; stays mounted afterwards so closing still animates
export default function LazyWaitlistDialog(
  props: ComponentProps<typeof WaitlistDialogComponent>,
) {
  const [used, setUsed] = useState(false);
  if (props.country && !used) setUsed(true);

  return used ? <WaitlistDialog {...props} /> : null;
}
