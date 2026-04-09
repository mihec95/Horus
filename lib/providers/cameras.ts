import { CAMERA_REFRESH_MS } from "@/lib/config";
import { getDemoCameras } from "@/lib/demo-data";
import { makeLayerResponse } from "@/lib/providers/common";
import type { LayerResponse } from "@/lib/types";

export async function getCamerasLayer(): Promise<LayerResponse> {
  return makeLayerResponse("camera", "Demo Cameras", getDemoCameras(), {
    health: "mock",
    refreshMs: CAMERA_REFRESH_MS,
    message: "Static demo camera points."
  });
}
