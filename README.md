# God's Eye

WorldView-style browser geospatial intelligence dashboard built with Next.js 14, TypeScript, Tailwind CSS, and CesiumJS.

## Folder Structure

```text
app/
  api/
    aircraft/route.ts
    cameras/route.ts
    events/route.ts
    satellites/route.ts
    ships/route.ts
    world/route.ts
  globals.css
  layout.tsx
  page.tsx
components/
  cesium-globe.tsx
  dashboard.tsx
data/
  cameras.json
  events.json
  ships.json
lib/
  client/
    use-command-center.ts
  providers/
    aircraft.ts
    cameras.ts
    common.ts
    events.ts
    satellites.ts
    ships.ts
    world.ts
  config.ts
  demo-data.ts
  types.ts
scripts/
  copy-cesium-assets.mjs
.env.example
next.config.mjs
package.json
tailwind.config.ts
tsconfig.json
```

## MVP Features

- Fullscreen command-center homepage
- Cesium 3D globe with tactical styling
- Google Photorealistic 3D Tiles support when `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is configured
- Fallback to Cesium World Terrain / OSM buildings when Google tiles are unavailable
- Public-data layers for aircraft, ships, satellites, cameras, and events
- Live mode plus replay timeline
- Search, focus jump, layer toggles, visual modes, detail inspector
- Mock ships and cameras so the app works without commercial feeds

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create local env:

```bash
cp .env.example .env.local
```

3. Run locally:

```bash
npm run dev
```

4. Open `http://localhost:3000`.

## Provider Notes

- `lib/providers/aircraft.ts` uses OpenSky and normalizes states into the shared entity schema.
- `lib/providers/satellites.ts` uses N2YO when configured and otherwise falls back to demo orbit tracks.
- `lib/providers/ships.ts` intentionally ships with a mock AIS adapter.
- `lib/providers/cameras.ts` and `lib/providers/events.ts` use local seed data.
- `lib/providers/ships.ts` is the main swap point for a real AIS/commercial maritime feed later.

## Disclaimer

This app is for public-data visualization. It is not a complete surveillance or situational-awareness system.
