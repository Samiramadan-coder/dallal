import Image from "@/components/reusable/app-image";
import { getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";
import { photoUrl, type StorePage } from "@/types/store-page";

import { eyebrow } from "./section";

// What the store wrote about itself: about, specialities, brands, photos
export function hasAbout(store: StorePage): boolean {
  return Boolean(
    store.about ||
      store.description ||
      store.specialities.length ||
      store.brands.length ||
      store.photos.length,
  );
}

export default async function StoreAbout({ store }: { store: StorePage }) {
  const t = await getTranslations("StoreProfile.about");
  const groups = [
    { label: t("specializations"), items: store.specialities },
    { label: t("brands"), items: store.brands },
  ].filter((group) => group.items.length > 0);
  const photos = store.photos.map(photoUrl);

  return (
    <>
      {(store.about ?? store.description) && (
        <p className="max-w-2xl whitespace-pre-line leading-relaxed text-[#2A2A22]">
          {store.about ?? store.description}
        </p>
      )}

      {groups.map((group) => (
        <div key={group.label} className="mt-5 first:mt-0">
          <h3 className={eyebrow}>{group.label}</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {group.items.map((item) => (
              <li
                key={item}
                className="rounded-full bg-[#F5EFE0] px-3 py-1.5 text-sm text-foreground"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}

      {photos.length > 0 && (
        <div className="mt-5 first:mt-0">
          <h3 className={eyebrow}>{t("photos")}</h3>
          {/* The first is shown large, beside two rows of two */}
          <ul className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:grid-rows-2">
            {photos.map((photo, i) => (
              <li
                key={photo}
                className={cn(
                  "relative aspect-square overflow-hidden rounded-xl bg-[#F2EEE6]",
                  i === 0 && "col-span-2 sm:row-span-2 sm:aspect-auto",
                )}
              >
                <Image
                  src={photo}
                  alt=""
                  fill
                  sizes={i === 0 ? "(min-width: 640px) 50vw, 100vw" : "25vw"}
                  className="object-cover"
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
