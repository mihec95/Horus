import { NextResponse } from "next/server";

import { getSatellitesLayer } from "@/lib/providers/satellites";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  return NextResponse.json(await getSatellitesLayer());
}
