import { NextResponse } from "next/server";

import { getShipsLayer } from "@/lib/providers/ships";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  return NextResponse.json(await getShipsLayer());
}
