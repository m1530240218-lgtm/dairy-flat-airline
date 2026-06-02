import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { scheduleToPublic } from "@/lib/apiHelpers";

function isDate(value: string | null): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const origin = searchParams.get("orig")?.toUpperCase();
    const destination = searchParams.get("dest")?.toUpperCase();
    const date1 = searchParams.get("date1");
    const date2 = searchParams.get("date2");
    const passengers = Number(searchParams.get("passengers") || "1");

    if (!origin || !destination || !isDate(date1) || !isDate(date2)) {
      return NextResponse.json(
        {
          ok: false,
          message: "Required query: /api/schedules?date1=YYYY-MM-DD&date2=YYYY-MM-DD&orig=NZNE&dest=YSSY",
        },
        { status: 400 },
      );
    }

    if (origin === destination) {
      return NextResponse.json({ ok: false, message: "Origin and destination must be different." }, { status: 400 });
    }

    const requestedSeats = Number.isFinite(passengers) && passengers > 0 ? Math.min(passengers, 6) : 1;
    const db = await getDb();
    const docs = await db
      .collection<any>("schedules")
      .find({
        origin,
        destination,
        departureDateLocal: { $gte: date1, $lte: date2 },
      })
      .sort({ departureUTC: 1 })
      .limit(100)
      .toArray();

    const schedules = docs.map(scheduleToPublic).filter((flight) => flight.seatsRemaining >= requestedSeats);

    return NextResponse.json({ ok: true, count: schedules.length, schedules });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message: "Could not search schedules.",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
