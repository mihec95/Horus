import { clsx } from "clsx";

export function formatNumber(value?: number, digits = 0) {
  if (value === undefined || Number.isNaN(value)) return "N/A";
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits
  }).format(value);
}

export function formatAltitude(value?: number) {
  if (value === undefined) return "N/A";
  return `${formatNumber(value, 0)} m`;
}

export function formatSpeed(value?: number) {
  if (value === undefined) return "N/A";
  return `${formatNumber(value, 0)} km/h`;
}

export function formatTimestamp(value?: number) {
  if (!value) return "N/A";
  return new Date(value).toLocaleString();
}

export function hudClassName(...inputs: Array<string | false | null | undefined>) {
  return clsx("hud-panel rounded-2xl", ...inputs);
}
