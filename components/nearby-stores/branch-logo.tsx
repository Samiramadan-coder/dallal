import Image from "@/components/reusable/app-image";
import { mediaUrl } from "@/lib/listing-media";
import { cn } from "@/lib/utils";

// First letters of the first two words, for stores without a logo
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

export default function BranchLogo({
  name,
  logo,
  vip,
}: {
  name: string;
  logo: string | null;
  vip: boolean;
}) {
  const src = mediaUrl(logo);

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1B6B4A] text-sm font-bold text-[#E8D5A0]",
        vip && "ring-2 ring-[#D4AF37] ring-offset-2",
      )}
    >
      {src ? (
        <Image src={src} alt="" fill sizes="48px" className="bg-white object-cover" />
      ) : (
        initials(name)
      )}
    </span>
  );
}
