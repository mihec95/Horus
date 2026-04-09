import { NextResponse } from "next/server";

import { getWorldState } from "@/lib/providers/world";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  return NextResponse.json(await getWorldState());
}
