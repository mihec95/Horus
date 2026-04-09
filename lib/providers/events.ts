import { CAMERA_REFRESH_MS } from "@/lib/config";
import { getSeedEvents } from "@/lib/demo-data";
import { makeLayerResponse } from "@/lib/providers/common";
import type { LayerResponse } from "@/lib/types";

export async function getEventsLayer(): Promise<LayerResponse> {
  return makeLayerResponse("event", "Seed Events", getSeedEvents(), {
    health: "mock",
    refreshMs: CAMERA_REFRESH_MS,
    message: "Local incident/event seed data."
  });
}
