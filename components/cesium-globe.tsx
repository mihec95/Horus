"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import type { VisualMode, WorldEntity } from "@/lib/types";

type CesiumGlobeProps = {
  entities: WorldEntity[];
  selectedId: string | null;
  selectedTrail: WorldEntity[];
  showLabels: boolean;
  showTrails: boolean;
  visualMode: VisualMode;
  focusId: string | null;
  onSelect: (id: string | null) => void;
  onFocusHandled: () => void;
};

type CesiumRuntime = Record<string, any>;

declare global {
  interface Window {
    Cesium?: CesiumRuntime;
    CESIUM_BASE_URL?: string;
  }
}

const TYPE_COLORS: Record<WorldEntity["type"], string> = {
  aircraft: "#6fe7ff",
  ship: "#ffb453",
  satellite: "#be95ff",
  camera: "#7ef7b8",
  event: "#ff6f91"
};

function ensureCesiumRuntime() {
  if (typeof window === "undefined") return Promise.reject(new Error("No browser runtime."));
  if (window.Cesium) return Promise.resolve(window.Cesium);

  window.CESIUM_BASE_URL = "/cesium";

  if (!document.getElementById("cesium-css")) {
    const css = document.createElement("link");
    css.id = "cesium-css";
    css.rel = "stylesheet";
    css.href = "/cesium/Widgets/widgets.css";
    document.head.appendChild(css);
  }

  return new Promise<CesiumRuntime>((resolve, reject) => {
    const existing = document.getElementById("cesium-script") as HTMLScriptElement | null;

    const finish = () => {
      if (window.Cesium) resolve(window.Cesium);
      else reject(new Error("Cesium runtime did not initialize."));
    };

    if (existing) {
      existing.addEventListener("load", finish, { once: true });
      existing.addEventListener("error", () => reject(new Error("Cesium runtime failed to load.")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.id = "cesium-script";
    script.src = "/cesium/Cesium.js";
    script.async = true;
    script.addEventListener("load", finish, { once: true });
    script.addEventListener("error", () => reject(new Error("Cesium runtime failed to load.")), { once: true });
    document.body.appendChild(script);
  });
}

function pointSize(entity: WorldEntity) {
  if (entity.type === "satellite") return 8;
  if (entity.type === "event") return 10;
  if (entity.type === "camera") return 7;
  return 6;
}

function rootColor(entity: WorldEntity, visualMode: VisualMode) {
  if (visualMode === "thermal") {
    if (entity.type === "event") return "#ff5f5f";
    if (entity.type === "satellite") return "#ffd166";
    return "#fff275";
  }
  return TYPE_COLORS[entity.type];
}

export function CesiumGlobe({
  entities,
  selectedId,
  selectedTrail,
  showLabels,
  showTrails,
  visualMode,
  focusId,
  onSelect,
  onFocusHandled
}: CesiumGlobeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<any>(null);
  const cesiumRef = useRef<CesiumRuntime | null>(null);
  const entityMapRef = useRef<Map<string, any>>(new Map());
  const trailRef = useRef<any>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const overlayClass = useMemo(() => {
    if (visualMode === "thermal") return "bg-orange-500/5";
    if (visualMode === "scanline") return "bg-cyan-400/[0.03]";
    if (visualMode === "minimal") return "bg-transparent";
    return "bg-cyan-400/[0.02]";
  }, [visualMode]);

  useEffect(() => {
    let active = true;

    const init = async () => {
      if (!containerRef.current) return;
      const Cesium = await ensureCesiumRuntime();
      if (!active || !containerRef.current) return;

      setStatus("loading");
      setErrorMessage(null);
      cesiumRef.current = Cesium;

      Cesium.Ion.defaultAccessToken = process.env.NEXT_PUBLIC_CESIUM_ION_TOKEN ?? "";

      const viewer = new Cesium.Viewer(containerRef.current, {
        animation: false,
        timeline: false,
        baseLayerPicker: false,
        geocoder: false,
        homeButton: false,
        sceneModePicker: false,
        navigationHelpButton: false,
        fullscreenButton: false,
        infoBox: false,
        selectionIndicator: false,
        requestRenderMode: true,
        maximumRenderTimeChange: Number.POSITIVE_INFINITY,
        shouldAnimate: true
      });

      if (viewer.imageryLayers?.length) {
        viewer.imageryLayers.removeAll();
      }

      try {
        const naturalEarth = await Cesium.TileMapServiceImageryProvider.fromUrl(
          "/cesium/Assets/Textures/NaturalEarthII"
        );
        viewer.imageryLayers.addImageryProvider(naturalEarth);
      } catch {
        viewer.imageryLayers.addImageryProvider(
          new Cesium.UrlTemplateImageryProvider({
            url: "/cesium/Assets/Textures/NaturalEarthII/{z}/{x}/{reverseY}.jpg",
            minimumLevel: 0,
            maximumLevel: 2
          })
        );
      }

      viewer.scene.backgroundColor = Cesium.Color.fromCssColorString("#03070d");
      viewer.scene.globe.show = true;
      viewer.scene.globe.baseColor = Cesium.Color.fromCssColorString("#122234");
      viewer.scene.globe.enableLighting = visualMode !== "minimal";
      viewer.scene.fog.enabled = false;
      viewer.scene.highDynamicRange = false;
      viewer.resolutionScale = 1;

      try {
        const googleKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
        if (googleKey && typeof Cesium.createGooglePhotorealistic3DTileset === "function") {
          const tileset = await Cesium.createGooglePhotorealistic3DTileset({ key: googleKey });
          viewer.scene.primitives.add(tileset);
        } else {
          if (typeof Cesium.createWorldTerrainAsync === "function") {
            viewer.terrainProvider = await Cesium.createWorldTerrainAsync();
          }
          if (typeof Cesium.createOsmBuildingsAsync === "function") {
            const buildings = await Cesium.createOsmBuildingsAsync();
            viewer.scene.primitives.add(buildings);
          }
        }
      } catch {
        viewer.scene.globe.baseColor = Cesium.Color.fromCssColorString("#122234");
      }

      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(8, 24, 23_000_000),
        duration: 0
      });

      const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
      handler.setInputAction((click: any) => {
        const picked = viewer.scene.pick(click.position);
        const id = picked?.id?.id;
        onSelect(typeof id === "string" ? id : null);
      }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

      viewerRef.current = viewer;
      setStatus("ready");
      viewer.scene.requestRender();
    };

    init().catch((error) => {
      setStatus("error");
      setErrorMessage(error instanceof Error ? error.message : "Cesium initialization failed.");
    });

    return () => {
      active = false;
      viewerRef.current?.destroy();
      viewerRef.current = null;
      entityMapRef.current.clear();
    };
  }, [onSelect, visualMode]);

  useEffect(() => {
    const viewer = viewerRef.current;
    const Cesium = cesiumRef.current;
    if (!viewer || !Cesium) return;

    const existing = entityMapRef.current;
    const nextIds = new Set<string>();

    for (const entity of entities) {
      nextIds.add(entity.id);
      const existingEntity = existing.get(entity.id);
      const position = Cesium.Cartesian3.fromDegrees(entity.lon, entity.lat, entity.alt ?? 0);

      if (!existingEntity) {
        const nextEntity = viewer.entities.add({
          id: entity.id,
          position,
          point: {
            pixelSize: pointSize(entity),
            color: Cesium.Color.fromCssColorString(rootColor(entity, visualMode)).withAlpha(0.92),
            outlineColor: Cesium.Color.WHITE.withAlpha(0.42),
            outlineWidth: selectedId === entity.id ? 2 : 1,
            disableDepthTestDistance: Number.POSITIVE_INFINITY
          },
          label: {
            text: entity.name,
            show: showLabels,
            font: "600 11px IBM Plex Mono",
            fillColor: Cesium.Color.WHITE,
            outlineColor: Cesium.Color.BLACK,
            outlineWidth: 2,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            pixelOffset: new Cesium.Cartesian2(0, 18),
            disableDepthTestDistance: Number.POSITIVE_INFINITY
          }
        });
        existing.set(entity.id, nextEntity);
        continue;
      }

      existingEntity.position = position;
      if (existingEntity.point) {
        existingEntity.point.color = Cesium.Color.fromCssColorString(rootColor(entity, visualMode)).withAlpha(0.92);
        existingEntity.point.outlineWidth = selectedId === entity.id ? 2 : 1;
      }
      if (existingEntity.label) {
        existingEntity.label.text = entity.name;
        existingEntity.label.show = showLabels;
      }
    }

    for (const [id, viewerEntity] of existing) {
      if (nextIds.has(id)) continue;
      viewer.entities.remove(viewerEntity);
      existing.delete(id);
    }

    viewer.scene.requestRender();
  }, [entities, selectedId, showLabels, visualMode]);

  useEffect(() => {
    const viewer = viewerRef.current;
    const Cesium = cesiumRef.current;
    if (!viewer || !Cesium) return;

    if (trailRef.current) {
      viewer.entities.remove(trailRef.current);
      trailRef.current = null;
    }

    if (!showTrails || selectedTrail.length < 2) {
      viewer.scene.requestRender();
      return;
    }

    trailRef.current = viewer.entities.add({
      id: "__trail__",
      polyline: {
        positions: selectedTrail.map((point) => Cesium.Cartesian3.fromDegrees(point.lon, point.lat, point.alt ?? 0)),
        width: 2,
        material: Cesium.Color.fromCssColorString("#6fe7ff").withAlpha(0.45)
      }
    });

    viewer.scene.requestRender();
  }, [selectedTrail, showTrails]);

  useEffect(() => {
    const viewer = viewerRef.current;
    const Cesium = cesiumRef.current;
    if (!viewer || !Cesium || !focusId) return;

    const target = entities.find((entity) => entity.id === focusId);
    if (!target) return;

    viewer.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(target.lon, target.lat, Math.max(target.alt ?? 0, 900000)),
      duration: 1.2
    });
    onFocusHandled();
  }, [entities, focusId, onFocusHandled]);

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" />
      <div className={`pointer-events-none absolute inset-0 ${overlayClass}`} />
      {status !== "ready" ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="hud-panel rounded-2xl px-4 py-3 text-sm text-slate-200">
            {status === "loading" ? "Initializing geospatial scene..." : errorMessage ?? "Scene failed to load."}
          </div>
        </div>
      ) : null}
    </div>
  );
}
