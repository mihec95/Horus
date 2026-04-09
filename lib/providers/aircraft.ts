import { DEFAULT_REFRESH_MS } from "@/lib/config";
import { makeLayerResponse, safeFetchJson } from "@/lib/providers/common";
import type { LayerResponse, WorldEntity } from "@/lib/types";

type OpenSkyState = [
  string | null,
  string | null,
  string | null,
  number | null,
  number | null,
  number | null,
  number | null,
  boolean | null,
  number | null,
  number | null,
  number | null,
  unknown,
  number | null,
  number | null,
  number | null,
  boolean | null,
  number | null
];

type OpenSkyResponse = {
  time: number;
  states: OpenSkyState[] | null;
};

function normalizeAircraft(state: OpenSkyState, apiTime: number): WorldEntity | null {
  const [
    icao24,
    callsign,
    originCountry,
    timePosition,
    lastContact,
    lon,
    lat,
    onGround,
    velocity,
    heading,
    baroAltitude,
    ,
    geoAltitude,
    squawk
  ] = state;

  if (!icao24 || lat === null || lon === null) return null;

  return {
    id: `aircraft-${icao24}`,
    type: "aircraft",
    name: callsign?.trim() || icao24.toUpperCase(),
    lat,
    lon,
    alt: geoAltitude ?? baroAltitude ?? undefined,
    speed: velocity !== null && velocity !== undefined ? velocity * 3.6 : undefined,
    heading: heading ?? undefined,
    timestamp: (timePosition ?? lastContact ?? apiTime) * 1000,
    source: "OpenSky Network",
    metadata: {
      icao24,
      originCountry,
      onGround: Boolean(onGround),
      squawk
    }
  };
}

export async function getAircraftLayer(): Promise<LayerResponse> {
  const username = process.env.OPENSKY_USERNAME;
  const password = process.env.OPENSKY_PASSWORD;
  const bbox = process.env.OPENSKY_BBOX;
  const params = new URLSearchParams();

  if (bbox) {
    const [lamin, lomin, lamax, lomax] = bbox.split(",").map((value) => value.trim());
    if (lamin && lomin && lamax && lomax) {
      params.set("lamin", lamin);
      params.set("lomin", lomin);
      params.set("lamax", lamax);
      params.set("lomax", lomax);
    }
  }

  const headers =
    username && password
      ? {
          Authorization: `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`
        }
      : undefined;

  try {
    const data = await safeFetchJson<OpenSkyResponse>(
      `https://opensky-network.org/api/states/all${params.size ? `?${params}` : ""}`,
      { headers }
    );

    const items = (data.states ?? [])
      .map((state) => normalizeAircraft(state, data.time))
      .filter((item): item is WorldEntity => Boolean(item))
      .slice(0, 350);

    return makeLayerResponse("aircraft", "OpenSky Network", items, {
      health: items.length ? "live" : "empty",
      refreshMs: DEFAULT_REFRESH_MS,
      message: username
        ? "Authenticated OpenSky feed."
        : "Unauthenticated OpenSky feed with limited rate and coverage."
    });
  } catch (error) {
    return makeLayerResponse("aircraft", "OpenSky Network", [], {
      health: "error",
      refreshMs: DEFAULT_REFRESH_MS,
      message: error instanceof Error ? error.message : "Aircraft provider failed."
    });
  }
}
