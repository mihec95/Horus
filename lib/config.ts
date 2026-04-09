import type { CameraBounds, VisualMode } from "@/lib/types";

export const APP_NAME = "God's Eye";
export const APP_TAGLINE = "Public Geospatial Intelligence Interface";
export const APP_DISCLAIMER =
  "God's Eye is a public-data geospatial visualization experience. Coverage is partial, delayed, and source-dependent. It does not represent complete real-world awareness.";

export const DEFAULT_REFRESH_MS = 15000;
export const SATELLITE_REFRESH_MS = 30000;
export const CAMERA_REFRESH_MS = 60000;
export const REPLAY_WINDOW_MS = 60 * 60 * 1000;
export const REPLAY_STEP_MS = 60 * 1000;

export const INITIAL_CAMERA: CameraBounds = {
  west: -20,
  south: -5,
  east: 30,
  north: 55,
  height: 18_000_000
};

export const VISUAL_MODE_LABELS: Record<VisualMode, string> = {
  night: "Night",
  thermal: "Thermal",
  scanline: "Scanline",
  minimal: "Minimal"
};

export const GOOGLE_TILES_ENABLED = Boolean(process.env.GOOGLE_MAPS_API_KEY);
