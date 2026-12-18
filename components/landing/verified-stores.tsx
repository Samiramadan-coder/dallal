import { getHome } from "@/lib/api/home";

import StoreShopCard from "./store-shop-card";
import StoresCarousel from "./stores-carousel";

export default async function VerifiedStores() {
  const shops = (await getHome())?.verified_shops ?? [];

  if (!shops.length) return null;

  return (
    <StoresCarousel>
      {shops.map((shop) => (
        <li key={shop.id} className="w-72 shrink-0 snap-start">
          <StoreShopCard shop={shop} />
        </li>
      ))}
    </StoresCarousel>
  );
}
