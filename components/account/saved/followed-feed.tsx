import { getTranslations } from "next-intl/server";

import ListingCard from "@/components/reusable/listing-card";
import { getFollowedFeed } from "@/lib/api/saved";

// The newest listings of the stores the user follows; hidden while there are
// none
export default async function FollowedFeed() {
  const [t, feed] = await Promise.all([
    getTranslations("Account.pages.saved"),
    getFollowedFeed(),
  ]);
  if (!feed?.data.length) return null;

  return (
    <section aria-labelledby="followed-feed-title">
      <h2 id="followed-feed-title" className="mb-4 text-lg font-bold text-[#1A1A14] ltr:font-playfair">
        {t("feed")}
      </h2>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {feed.data.map((listing) => (
          <li key={listing.id} className="flex flex-col *:flex-1">
            <ListingCard listing={listing} />
          </li>
        ))}
      </ul>
    </section>
  );
}
