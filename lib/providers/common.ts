import type { EntityType, LayerResponse, WorldEntity } from "@/lib/types";

export function makeLayerResponse(
  layer: EntityType,
  source: string,
  items: WorldEntity[],
  meta: Omit<LayerResponse["meta"], "layer" | "source" | "fetchedAt">
): LayerResponse {
  return {
    items,
    meta: {
      layer,
      source,
      fetchedAt: Date.now(),
      ...meta
    }
  };
}

export async function safeFetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    next: { revalidate: 0 }
  });

  if (!response.ok) {
    throw new Error(`Request failed with ${response.status}.`);
  }

  return (await response.json()) as T;
}
