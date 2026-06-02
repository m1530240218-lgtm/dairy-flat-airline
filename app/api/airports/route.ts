import { NextResponse } from "next/server";
import { AIRPORT_LIST, ROUTE_GUIDANCE } from "@/lib/airlineData";

export async function GET() {
  return NextResponse.json({ airports: AIRPORT_LIST, guidance: ROUTE_GUIDANCE });
}
