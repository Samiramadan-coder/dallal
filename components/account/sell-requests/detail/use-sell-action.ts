"use client";

import { useTransition } from "react";
import { toast } from "sonner";

import { useRouter } from "@/i18n/navigation";
import type { ActionResult } from "@/lib/api/errors";

// Runs a sell request action, shows the API's message and reloads the page.
// A failure reloads too: the request may have changed meanwhile
export function useSellAction() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<ActionResult<{ message: string | null }>>, done: () => void) {
    startTransition(async () => {
      const result = await action();
      if (!result.ok) toast.error(result.message);
      else if (result.data.message) toast.success(result.data.message);
      done();
      router.refresh();
    });
  }

  return { pending, run };
}
