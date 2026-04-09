export type EntityType = "aircraft" | "ship" | "satellite" | "camera" | "event";

export type WorldEntity = {
  id: string;
  type: EntityType;
  name: string;
  lat: number;
  lon: number;
  alt?: number;
  speed?: number;
  heading?: number;
  timestamp: number;
  source: string;
  metadata?: Record<string, unknown>;
};

export type DataHealth = "live" | "degraded" | "mock" | "offline" | "empty" | "error";

export type LayerResponse = {
  items: WorldEntity[];
  meta: {
    layer: EntityType;
    source: string;
    health: DataHealth;
    fetchedAt: number;
    refreshMs: number;
    message?: string;
  };
};

export type WorldResponse = {
  layers: Record<EntityType, LayerResponse>;
  generatedAt: number;
  disclaimer: string;
};

export type VisualMode = "night" | "thermal" | "scanline" | "minimal";

export type LayerVisibility = Record<EntityType, boolean> & {
  trails: boolean;
  labels: boolean;
  cameras: boolean;
  incidents: boolean;
};

export type ReplayMode = "live" | "replay";

export type ReplaySnapshot = {
  timestamp: number;
  entities: WorldEntity[];
};

export type CameraBounds = {
  west: number;
  south: number;
  east: number;
  north: number;
  height: number;
};
