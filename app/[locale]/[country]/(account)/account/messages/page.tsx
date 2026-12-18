import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import ChatPage, { type ChatSearchParams } from "@/components/chat/chat-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account.pages.messages");
  return { title: t("title") };
}

export default function Page({ searchParams }: { searchParams: ChatSearchParams }) {
  return <ChatPage mode="personal" searchParams={searchParams} />;
}
