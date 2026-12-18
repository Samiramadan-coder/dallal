import {
  BadgeCheck,
  Bell,
  Coins,
  CreditCard,
  HandCoins,
  Heart,
  MessageCircle,
  Star,
  Tag,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import type { NotificationCategory } from "@/types/notifications";

const ICONS: Record<NotificationCategory, LucideIcon> = {
  messages: MessageCircle,
  offers: HandCoins,
  reviews: Star,
  verification: BadgeCheck,
  listings: Tag,
  billing: CreditCard,
  saved: Heart,
  sell_requests: Coins,
  account: UserRound,
};

// The notification has no picture of its own: its category's icon stands in
export default function CategoryIcon({ category }: { category: NotificationCategory }) {
  const Icon = ICONS[category] ?? Bell;
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#f4efe6] text-[#1B6B4A]">
      <Icon className="size-4.5" aria-hidden />
    </span>
  );
}
