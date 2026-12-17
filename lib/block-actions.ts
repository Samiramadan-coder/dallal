"use server";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { toId, toMode, writeHeaders } from "@/lib/listing-mode";

// Blocking a person, for the user or for the store the dashboard manages (the
// acting store; its members who can sell). It works both ways: no new chat and
// no message between them. A store in a thread is blocked through its owner:
// pass the owner's user id. Failures carry the API's code: self_block (422)

type Result = ActionResult<{ message: string | null }>;
type Response = { data: unknown; message: string | null };

export async function blockUser(userId: number, mode: unknown): Promise<Result> {
  return runAction(async () => {
    const res = await api.post<Response>(
      `/v1/users/${toId(userId, "user")}/block`,
      {},
      { headers: await writeHeaders(toMode(mode)) },
    );
    return { message: res?.message ?? null };
  });
}

export async function unblockUser(userId: number, mode: unknown): Promise<Result> {
  return runAction(async () => {
    const res = await api.delete<Response>(
      `/v1/users/${toId(userId, "user")}/block`,
      undefined,
      { headers: await writeHeaders(toMode(mode)) },
    );
    return { message: res?.message ?? null };
  });
}
