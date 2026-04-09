import { NextResponse } from "next/server";

import { getEventsLayer } from "@/lib/providers/events";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  return NextResponse.json(await getEventsLayer());
}
