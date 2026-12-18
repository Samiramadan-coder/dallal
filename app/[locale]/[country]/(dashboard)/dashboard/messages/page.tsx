import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import ChatPage, { type ChatSearchParams } from "@/components/chat/chat-page";
import { requireStore } from "@/lib/store-session";
import { hasRole, LISTING_EDITORS } from "@/types/my-store";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Dashboard.pages.messages");
  return { title: t("title") };
}

export default async function Page({ searchParams }: { searchParams: ChatSearchParams }) {
  const { store } = await requireStore();
  // Every role reads the store's chats; a viewer can't reply
  return <ChatPage mode="store" searchParams={searchParams} canSend={hasRole(store.role, LISTING_EDITORS)} />;
}
