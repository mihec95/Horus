import { NextResponse } from "next/server";

import { getCamerasLayer } from "@/lib/providers/cameras";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  return NextResponse.json(await getCamerasLayer());
}
