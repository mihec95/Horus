"use client";

import { useMemo } from "react";

import { CesiumGlobe } from "@/components/cesium-globe";
import { APP_DISCLAIMER, APP_NAME, APP_TAGLINE, VISUAL_MODE_LABELS } from "@/lib/config";
import { useCommandCenter } from "@/lib/client/use-command-center";
import type { VisualMode } from "@/lib/types";

function formatTimestamp(value?: number) {
  if (!value) return "N/A";
  return new Date(value).toLocaleString();
}

function tone(health: string) {
  if (health === "live") return "text-emerald-300";
  if (health === "mock") return "text-amber-300";
  if (health === "degraded" || health === "error") return "text-rose-300";
  return "text-slate-300";
}

export function Dashboard() {
  const store = useCommandCenter();

  const rootModeClass = useMemo(() => {
    if (store.visualMode === "scanline") return "mode-scanline";
    if (store.visualMode === "thermal") return "mode-thermal";
    if (store.visualMode === "minimal") return "mode-minimal";
    return "";
  }, [store.visualMode]);

  return (
    <main className={`relative h-screen overflow-hidden bg-[#03070d] ${rootModeClass}`}>
      <div className="absolute inset-0 hud-grid opacity-40" />
      <div className="absolute inset-0">
        <CesiumGlobe
          entities={store.filteredEntities}
          selectedId={store.selectedId}
          selectedTrail={store.selectedTrail}
          visualMode={store.visualMode}
          showLabels={store.visibility.labels}
          showTrails={store.visibility.trails}
          onFocusHandled={() => store.setFocusedId(null)}
          onSelect={store.setSelectedId}
          focusId={store.focusedId}
        />
      </div>

      <div className="pointer-events-none absolute inset-0 grid grid-cols-1 grid-rows-[auto_1fr_auto] gap-3 p-3 lg:grid-cols-[320px_minmax(0,1fr)_360px] lg:grid-rows-[auto_1fr_auto] lg:p-5">
        <section className="pointer-events-auto col-span-1 lg:col-span-3">
          <div className="hud-panel flex flex-col gap-3 rounded-2xl px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.38em] text-cyan-300/75">{APP_NAME}</p>
              <h1 className="mt-1 text-xl font-semibold lg:text-2xl">{APP_TAGLINE}</h1>
            </div>
            <div className="flex flex-1 items-center gap-3 lg:max-w-3xl">
              <input
                value={store.search}
                onChange={(event) => store.setSearch(event.target.value)}
                placeholder="Search callsign, vessel, NORAD, camera, or incident"
                className="w-full rounded-xl border border-cyan-400/15 bg-[#07111d]/80 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
              />
              <button
                type="button"
                onClick={() => {
                  const target = store.filteredEntities[0];
                  if (!target) return;
                  store.setSelectedId(target.id);
                  store.setFocusedId(target.id);
                }}
                className="rounded-xl border border-cyan-300/20 bg-cyan-300/10 px-4 py-3 text-sm text-cyan-100"
              >
                Jump
              </button>
            </div>
          </div>
        </section>

        <aside className="pointer-events-auto hidden lg:block">
          <div className="hud-panel h-full rounded-2xl p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-slate-400">Layer Manager</p>
            <div className="mt-4 space-y-2">
              {[
                ["aircraft", "Aircraft"],
                ["ship", "Ships"],
                ["satellite", "Satellites"],
                ["cameras", "CCTV Cameras"],
                ["incidents", "Incidents"],
                ["trails", "Trails"],
                ["labels", "Labels"]
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => store.setVisibility((current) => ({ ...current, [key]: !current[key as keyof typeof current] }))}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-sm ${
                    store.visibility[key as keyof typeof store.visibility]
                      ? "border-cyan-300/30 bg-cyan-300/10 text-white"
                      : "border-cyan-400/10 bg-[#08111a]/80 text-slate-400"
                  }`}
                >
                  <span>{label}</span>
                  <span className="font-mono text-xs uppercase">
                    {store.visibility[key as keyof typeof store.visibility] ? "On" : "Off"}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-slate-400">Visual Modes</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {(Object.keys(VISUAL_MODE_LABELS) as VisualMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => store.setVisualMode(mode)}
                    className={`rounded-xl border px-3 py-2 text-sm ${
                      store.visualMode === mode
                        ? "border-cyan-300/30 bg-cyan-300/10 text-white"
                        : "border-cyan-400/10 bg-[#08111a]/80 text-slate-400"
                    }`}
                  >
                    {VISUAL_MODE_LABELS[mode]}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-cyan-400/10 bg-[#08111a]/80 p-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-cyan-300">Aircraft</p>
                <p className="mt-2 text-2xl font-semibold">{store.counters.aircraft}</p>
              </div>
              <div className="rounded-xl border border-cyan-400/10 bg-[#08111a]/80 p-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-violet-300">Satellites</p>
                <p className="mt-2 text-2xl font-semibold">{store.counters.satellite}</p>
              </div>
              <div className="rounded-xl border border-cyan-400/10 bg-[#08111a]/80 p-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-amber-300">Ships</p>
                <p className="mt-2 text-2xl font-semibold">{store.counters.ship}</p>
              </div>
              <div className="rounded-xl border border-cyan-400/10 bg-[#08111a]/80 p-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-rose-300">Incidents</p>
                <p className="mt-2 text-2xl font-semibold">{store.counters.event}</p>
              </div>
            </div>

            <div className="mt-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-slate-400">Source Health</p>
              <div className="mt-3 space-y-2">
                {store.statusCards.map((card) => (
                  <div key={card.label} className="rounded-xl border border-cyan-400/10 bg-[#08111a]/80 px-3 py-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm">{card.label}</span>
                      <span className={`font-mono text-xs uppercase ${tone(card.health)}`}>{card.health}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{card.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <section className="pointer-events-none hidden lg:block" />

        <aside className="pointer-events-auto hidden lg:block">
          <div className="hud-panel h-full rounded-2xl p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-slate-400">Selected Entity</p>
            {store.selectedEntity ? (
              <div className="mt-4 space-y-4 text-sm">
                <div>
                  <p className="text-slate-400">Name</p>
                  <p className="mt-1 text-lg font-semibold">{store.selectedEntity.name}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-slate-400">Type</p>
                    <p className="mt-1 capitalize">{store.selectedEntity.type}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Source</p>
                    <p className="mt-1">{store.selectedEntity.source}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Latitude</p>
                    <p className="mt-1">{store.selectedEntity.lat.toFixed(4)}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Longitude</p>
                    <p className="mt-1">{store.selectedEntity.lon.toFixed(4)}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Altitude</p>
                    <p className="mt-1">{store.selectedEntity.alt ? `${Math.round(store.selectedEntity.alt)} m` : "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Speed</p>
                    <p className="mt-1">{store.selectedEntity.speed ? `${Math.round(store.selectedEntity.speed)} km/h` : "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Heading</p>
                    <p className="mt-1">{store.selectedEntity.heading ? `${Math.round(store.selectedEntity.heading)} deg` : "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Timestamp</p>
                    <p className="mt-1">{formatTimestamp(store.selectedEntity.timestamp)}</p>
                  </div>
                </div>
                <div>
                  <p className="text-slate-400">Metadata</p>
                  <pre className="mt-2 overflow-auto rounded-xl border border-cyan-400/10 bg-[#08111a]/80 p-3 text-xs text-slate-300">
                    {JSON.stringify(store.selectedEntity.metadata ?? {}, null, 2)}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-cyan-400/15 bg-[#08111a]/70 p-4 text-sm text-slate-400">
                {store.isLoading ? "Loading world state..." : "Select a tracked entity on the globe."}
              </div>
            )}
          </div>
        </aside>

        <section className="pointer-events-auto col-span-1 lg:col-span-3">
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_420px]">
            <div className="hud-panel rounded-2xl px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-slate-400">Timeline</p>
                  <p className="mt-1 text-sm text-slate-300">
                    {store.replayMode === "live"
                      ? "Live mode streaming current layer state."
                      : `Replay frame ${store.replayIndex + 1} / ${store.timelineHistory.length}`}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => store.setReplayMode("live")}
                    className={`rounded-xl border px-3 py-2 text-sm ${
                      store.replayMode === "live"
                        ? "border-cyan-300/30 bg-cyan-300/10 text-white"
                        : "border-cyan-400/10 bg-[#08111a]/80 text-slate-400"
                    }`}
                  >
                    Live
                  </button>
                  <button
                    type="button"
                    onClick={() => store.setReplayMode("replay")}
                    className={`rounded-xl border px-3 py-2 text-sm ${
                      store.replayMode === "replay"
                        ? "border-cyan-300/30 bg-cyan-300/10 text-white"
                        : "border-cyan-400/10 bg-[#08111a]/80 text-slate-400"
                    }`}
                  >
                    Replay
                  </button>
                </div>
              </div>

              <input
                type="range"
                min={0}
                max={Math.max(0, store.timelineHistory.length - 1)}
                value={store.replayMode === "replay" ? store.replayIndex : Math.max(0, store.timelineHistory.length - 1)}
                onChange={(event) => {
                  store.setReplayMode("replay");
                  store.setReplayIndex(Number(event.target.value));
                }}
                className="mt-4 w-full accent-cyan-300"
              />
            </div>

            <div className="hud-panel rounded-2xl px-4 py-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-slate-400">Disclosure</p>
              <p className="mt-2 text-sm leading-6 text-slate-300">{store.world?.disclaimer ?? APP_DISCLAIMER}</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
