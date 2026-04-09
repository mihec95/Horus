import { SATELLITE_REFRESH_MS } from "@/lib/config";
import { makeLayerResponse, safeFetchJson } from "@/lib/providers/common";
import type { LayerResponse, WorldEntity } from "@/lib/types";

type N2YoResponse = {
  info?: {
    satid: number;
    satname: string;
  };
  positions?: Array<{
    satlatitude: number;
    satlongitude: number;
    sataltitude: number;
    satvelocity: number;
    azimuth: number;
    timestamp: number;
  }>;
};

function demoSatellites(): WorldEntity[] {
  const now = Date.now();
  return [
    {
      id: "satellite-demo-iss",
      type: "satellite",
      name: "ISS (Demo)",
      lat: 14 + Math.sin(now / 16000) * 22,
      lon: -110 + ((now / 220) % 220),
      alt: 408000,
      speed: 27600,
      heading: 62,
      timestamp: now,
      source: "Demo Orbit",
      metadata: { noradId: 25544 }
    },
    {
      id: "satellite-demo-starlink",
      type: "satellite",
      name: "STARLINK Demo",
      lat: -22 + Math.cos(now / 17000) * 18,
      lon: 40 + ((now / 260) % 240),
      alt: 540000,
      speed: 27100,
      heading: 118,
      timestamp: now,
      source: "Demo Orbit",
      metadata: { noradId: 48274 }
    }
  ];
}

async function getN2YoSatellite(
  apiKey: string,
  satelliteId: string,
  observerLat: string,
  observerLon: string,
  observerAlt: string
): Promise<WorldEntity | null> {
  const data = await safeFetchJson<N2YoResponse>(
    `https://api.n2yo.com/rest/v1/satellite/positions/${satelliteId}/${observerLat}/${observerLon}/${observerAlt}/1/&apiKey=${apiKey}`
  );

  const position = data.positions?.[0];
  if (!data.info || !position) return null;

  return {
    id: `satellite-${data.info.satid}`,
    type: "satellite",
    name: data.info.satname,
    lat: position.satlatitude,
    lon: position.satlongitude,
    alt: position.sataltitude * 1000,
    speed: position.satvelocity,
    heading: position.azimuth,
    timestamp: position.timestamp * 1000,
    source: "N2YO",
    metadata: { noradId: data.info.satid }
  };
}

export async function getSatellitesLayer(): Promise<LayerResponse> {
  const apiKey = process.env.N2YO_API_KEY;
  const ids = process.env.N2YO_SATELLITE_IDS;

  if (!apiKey || !ids) {
    return makeLayerResponse("satellite", "Demo Orbit", demoSatellites(), {
      health: "mock",
      refreshMs: SATELLITE_REFRESH_MS,
      message: "Demo orbital tracks. Configure N2YO for live-ish positions."
    });
  }

  try {
    const observerLat = process.env.N2YO_OBSERVER_LAT ?? "0";
    const observerLon = process.env.N2YO_OBSERVER_LON ?? "0";
    const observerAlt = process.env.N2YO_OBSERVER_ALT ?? "0";

    const items = (
      await Promise.all(
        ids
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean)
          .map((id) => getN2YoSatellite(apiKey, id, observerLat, observerLon, observerAlt))
      )
    ).filter((item): item is WorldEntity => Boolean(item));

    return makeLayerResponse("satellite", "N2YO", items, {
      health: items.length ? "live" : "empty",
      refreshMs: SATELLITE_REFRESH_MS,
      message: "Satellite layer depends on configured NORAD IDs and API quota."
    });
  } catch (error) {
    return makeLayerResponse("satellite", "N2YO", demoSatellites(), {
      health: "degraded",
      refreshMs: SATELLITE_REFRESH_MS,
      message: error instanceof Error ? error.message : "Satellite provider failed. Falling back to demo."
    });
  }
}
