"use server";

import { runAction, type ActionResult } from "@/lib/api/errors";
import { getLocation } from "@/lib/api/location";
import { getMapCard } from "@/lib/api/map";
import type { MapCard } from "@/types/map";

// The store card of a pin. data = null when the branch is no longer on the map
export async function loadMapCard(
  branchId: number,
  // false when the visitor is outside the country: no distance to show
  withLocation: boolean,
): Promise<ActionResult<MapCard | null>> {
  return runAction(async () => {
    // Action arguments come from the client: keep the path segment safe
    if (!Number.isInteger(branchId) || branchId <= 0) {
      throw new Error("Invalid branch");
    }
    return getMapCard(branchId, withLocation ? await getLocation() : null);
  });
}
