import { mediaUrl } from "@/lib/listing-media";
import type { MapBranch } from "@/types/map";
import { initials } from "./branch-logo";
import type { MapPin } from "./stores-map";

// The API's branches as the map's markers
export const toPins = (branches: MapBranch[]): MapPin[] =>
  branches.map((branch) => ({
    id: String(branch.id),
    lat: branch.lat,
    lng: branch.lng,
    name: branch.name,
    initials: initials(branch.name),
    logo: mediaUrl(branch.logo_url),
    vip: branch.vip,
  }));
