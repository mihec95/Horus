import cameraSeed from "@/data/cameras.json";
import eventSeed from "@/data/events.json";
import shipSeed from "@/data/ships.json";
import type { ReplaySnapshot, WorldEntity } from "@/lib/types";
import { REPLAY_STEP_MS, REPLAY_WINDOW_MS } from "@/lib/config";

function stamp<T extends WorldEntity>(items: T[]): T[] {
  const now = Date.now();
  return items.map((item, index) => ({
    ...item,
    timestamp: now - index * 30_000
  }));
}

export function getDemoShips(): WorldEntity[] {
  const now = Date.now();
  return stamp(shipSeed as WorldEntity[]).map((ship, index) => {
    const drift = (now / 1000 + index * 17) / 15;
    return {
      ...ship,
      lat: ship.lat + Math.sin(drift) * 0.18,
      lon: ship.lon + Math.cos(drift) * 0.24,
      heading: ((ship.heading ?? 0) + drift * 12) % 360,
      timestamp: now
    };
  });
}

export function getDemoCameras(): WorldEntity[] {
  return stamp(cameraSeed as WorldEntity[]);
}

export function getSeedEvents(): WorldEntity[] {
  return stamp(eventSeed as WorldEntity[]);
}

export function buildReplayHistory(entities: WorldEntity[]): ReplaySnapshot[] {
  const now = Date.now();
  const snapshots: ReplaySnapshot[] = [];

  for (let cursor = now - REPLAY_WINDOW_MS; cursor <= now; cursor += REPLAY_STEP_MS) {
    snapshots.push({
      timestamp: cursor,
      entities: entities.map((entity, index) => {
        if (entity.type === "camera" || entity.type === "event") {
          return entity;
        }

        const t = (cursor / 1000 + index * 13) / 20;
        return {
          ...entity,
          lat: entity.lat + Math.sin(t) * (entity.type === "satellite" ? 1.8 : 0.12),
          lon: entity.lon + Math.cos(t) * (entity.type === "satellite" ? 2.4 : 0.18),
          heading: ((entity.heading ?? 0) + t * 18) % 360,
          timestamp: cursor
        };
      })
    });
  }

  return snapshots;
}
