import { DEFAULT_REFRESH_MS } from "@/lib/config";
import { getDemoShips } from "@/lib/demo-data";
import { makeLayerResponse } from "@/lib/providers/common";
import type { LayerResponse } from "@/lib/types";

export async function getShipsLayer(): Promise<LayerResponse> {
  const provider = process.env.SHIPS_PROVIDER ?? "mock";

  // Swap this mock branch for a real AIS adapter later while keeping the same response shape.
  if (provider === "mock") {
    return makeLayerResponse("ship", "Mock AIS", getDemoShips(), {
      health: "mock",
      refreshMs: DEFAULT_REFRESH_MS,
      message: "Demo maritime traffic layer."
    });
  }

  return makeLayerResponse("ship", provider, [], {
    health: "degraded",
    refreshMs: DEFAULT_REFRESH_MS,
    message: `Ship provider "${provider}" is configured but no adapter is implemented yet.`
  });
}
