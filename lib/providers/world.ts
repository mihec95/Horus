import { APP_DISCLAIMER } from "@/lib/config";
import { getAircraftLayer } from "@/lib/providers/aircraft";
import { getCamerasLayer } from "@/lib/providers/cameras";
import { getEventsLayer } from "@/lib/providers/events";
import { getSatellitesLayer } from "@/lib/providers/satellites";
import { getShipsLayer } from "@/lib/providers/ships";
import type { WorldResponse } from "@/lib/types";

export async function getWorldState(): Promise<WorldResponse> {
  const [aircraft, ships, satellites, cameras, events] = await Promise.all([
    getAircraftLayer(),
    getShipsLayer(),
    getSatellitesLayer(),
    getCamerasLayer(),
    getEventsLayer()
  ]);

  return {
    generatedAt: Date.now(),
    disclaimer: APP_DISCLAIMER,
    layers: {
      aircraft,
      ship: ships,
      satellite: satellites,
      camera: cameras,
      event: events
    }
  };
}
