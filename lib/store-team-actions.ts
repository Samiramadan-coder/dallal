"use server";

import { api } from "@/lib/api/client";
import { runAction, type ActionResult } from "@/lib/api/errors";
import { getCurrentUser } from "@/lib/session";
import { requireStore } from "@/lib/store-session";
import { actingAs, setActiveStoreId } from "@/lib/active-store";
import { MEMBER_ROLES, OWNER_ONLY } from "@/types/my-store";
import type { InviteInput, MemberUpdate, StoreRole, TeamMember } from "@/types/my-store";

// The store's team and the invitations sent to the signed-in user. Failures
// carry the API's code: 422 no_account, is_owner, plan_limit (with
// upgrade_to), 403 not_a_member

type Message = { message: string | null };

// Action arguments come from the client: keep path segments safe
function toId(id: number, what: string): number {
  if (!Number.isInteger(id) || id <= 0) throw new Error(`Invalid ${what}`);
  return id;
}

function checkRole(role: string | undefined) {
  if (role !== undefined && !(MEMBER_ROLES as readonly string[]).includes(role)) {
    throw new Error("Invalid role");
  }
}

// The team's URL and the store-mode header for the store being managed
async function team(roles?: readonly StoreRole[], memberId?: number) {
  const { store } = await requireStore(roles);
  const member = memberId === undefined ? "" : `/${toId(memberId, "member")}`;
  return {
    url: `/v1/my/stores/${store.id}/team${member}`,
    options: { headers: actingAs(store.id) },
  };
}

// Someone who already has an account, by phone or email. They are emailed
export async function inviteMember(
  input: InviteInput,
): Promise<ActionResult<{ member: TeamMember } & Message>> {
  return runAction(async () => {
    checkRole(input.role);
    const { url, options } = await team(OWNER_ONLY);
    const res = await api.post<{ data: TeamMember } & Message>(url, input, options);
    return { member: res.data, message: res.message };
  });
}

export async function updateMember(
  memberId: number,
  update: MemberUpdate,
): Promise<ActionResult<Message>> {
  return runAction(async () => {
    checkRole(update.role);
    const { url, options } = await team(OWNER_ONLY, memberId);
    const res = await api.put<Message>(url, update, options);
    return { message: res?.message ?? null };
  });
}

// The owner removes a member, or a member leaves. Their personal account stays
export async function removeMember(memberId: number): Promise<ActionResult<Message>> {
  return runAction(async () => {
    const { url, options } = await team(undefined, memberId);
    const res = await api.delete<Message>(url, options);
    return { message: res?.message ?? null };
  });
}

// An invitation sent to me: accept (its store becomes the one the dashboard
// manages), or decline
export async function answerInvitation(
  memberId: number,
  storeId: number,
  accept: boolean,
): Promise<ActionResult<Message>> {
  return runAction(async () => {
    const res = await api.post<Message>(
      `/v1/my/store-invitations/${toId(memberId, "invitation")}/${accept ? "accept" : "decline"}`,
      {},
    );
    if (accept) await setActiveStoreId(toId(storeId, "store"));
    return { message: res?.message ?? null };
  });
}

// Store mode: which of the user's stores the dashboard manages
export async function selectStore(storeId: number): Promise<ActionResult<Message>> {
  return runAction(async () => {
    const user = await getCurrentUser();
    if (!user?.stores.some((store) => store.id === storeId)) throw new Error("Invalid store");
    await setActiveStoreId(storeId);
    return { message: null };
  });
}
