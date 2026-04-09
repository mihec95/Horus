"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { buildReplayHistory } from "@/lib/demo-data";
import { DEFAULT_REFRESH_MS } from "@/lib/config";
import type {
  EntityType,
  LayerVisibility,
  ReplayMode,
  ReplaySnapshot,
  VisualMode,
  WorldEntity,
  WorldResponse
} from "@/lib/types";

const DEFAULT_VISIBILITY: LayerVisibility = {
  aircraft: true,
  ship: false,
  satellite: false,
  camera: false,
  event: false,
  trails: true,
  labels: false,
  cameras: false,
  incidents: false
};

type LayerStatus = {
  label: string;
  health: string;
  message?: string;
};

function groupLayerStatus(world?: WorldResponse): LayerStatus[] {
  if (!world) return [];
  return [
    { label: "Aircraft", health: world.layers.aircraft.meta.health, message: world.layers.aircraft.meta.message },
    { label: "Ships", health: world.layers.ship.meta.health, message: world.layers.ship.meta.message },
    { label: "Satellites", health: world.layers.satellite.meta.health, message: world.layers.satellite.meta.message },
    { label: "Cameras", health: world.layers.camera.meta.health, message: world.layers.camera.meta.message },
    { label: "Events", health: world.layers.event.meta.health, message: world.layers.event.meta.message }
  ];
}

export function useCommandCenter() {
  const [world, setWorld] = useState<WorldResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [visualMode, setVisualMode] = useState<VisualMode>("night");
  const [replayMode, setReplayMode] = useState<ReplayMode>("live");
  const [replayIndex, setReplayIndex] = useState(0);
  const [visibility, setVisibility] = useState<LayerVisibility>(DEFAULT_VISIBILITY);
  const [timelineHistory, setTimelineHistory] = useState<ReplaySnapshot[]>([]);
  const refreshRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await fetch("/api/world", { cache: "no-store" });
        const payload = (await response.json()) as WorldResponse;
        if (cancelled) return;

        setWorld(payload);
        const replay = buildReplayHistory(Object.values(payload.layers).flatMap((layer) => layer.items));
        setTimelineHistory(replay);
        setReplayIndex((current) => Math.max(0, Math.min(current, Math.max(0, replay.length - 1))));
        setIsLoading(false);

        const nextRefresh = Math.min(
          ...Object.values(payload.layers).map((layer) => layer.meta.refreshMs ?? DEFAULT_REFRESH_MS)
        );
        refreshRef.current = setTimeout(load, Math.max(DEFAULT_REFRESH_MS, nextRefresh));
      } catch {
        if (cancelled) return;
        setIsLoading(false);
        refreshRef.current = setTimeout(load, DEFAULT_REFRESH_MS);
      }
    };

    load();

    return () => {
      cancelled = true;
      if (refreshRef.current) clearTimeout(refreshRef.current);
    };
  }, []);

  const liveEntities = useMemo(() => {
    if (!world) return [];
    return Object.values(world.layers).flatMap((layer) => layer.items);
  }, [world]);

  const activeEntities = useMemo(() => {
    if (replayMode === "replay" && timelineHistory.length) {
      return timelineHistory[Math.min(replayIndex, timelineHistory.length - 1)]?.entities ?? [];
    }
    return liveEntities;
  }, [liveEntities, replayIndex, replayMode, timelineHistory]);

  const filteredEntities = useMemo(() => {
    const query = search.trim().toLowerCase();

    return activeEntities.filter((entity) => {
      if (entity.type === "camera" && !visibility.cameras) return false;
      if (entity.type === "event" && !visibility.incidents) return false;
      if (entity.type !== "camera" && entity.type !== "event" && !visibility[entity.type]) return false;

      if (!query) return true;

      return [
        entity.name,
        entity.id,
        String(entity.metadata?.["icao24"] ?? ""),
        String(entity.metadata?.["mmsi"] ?? ""),
        String(entity.metadata?.["noradId"] ?? "")
      ].some((value) => value.toLowerCase().includes(query));
    });
  }, [activeEntities, search, visibility]);

  const selectedEntity = useMemo(
    () => filteredEntities.find((entity) => entity.id === selectedId) ?? null,
    [filteredEntities, selectedId]
  );

  const selectedTrail = useMemo(() => {
    if (!selectedId || !timelineHistory.length) return [];
    return timelineHistory
      .map((snapshot) => snapshot.entities.find((entity) => entity.id === selectedId))
      .filter((entity): entity is WorldEntity => Boolean(entity));
  }, [selectedId, timelineHistory]);

  const counters = useMemo(() => {
    return filteredEntities.reduce(
      (accumulator, entity) => {
        accumulator[entity.type] += 1;
        return accumulator;
      },
      { aircraft: 0, ship: 0, satellite: 0, camera: 0, event: 0 } as Record<EntityType, number>
    );
  }, [filteredEntities]);

  return {
    counters,
    filteredEntities,
    focusedId,
    isLoading,
    replayIndex,
    replayMode,
    search,
    selectedEntity,
    selectedId,
    selectedTrail,
    statusCards: groupLayerStatus(world ?? undefined),
    timelineHistory,
    visualMode,
    visibility,
    world,
    setFocusedId,
    setReplayIndex,
    setReplayMode,
    setSearch,
    setSelectedId,
    setVisualMode,
    setVisibility
  };
}
