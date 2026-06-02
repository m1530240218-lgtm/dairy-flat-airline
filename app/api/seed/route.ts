import { NextResponse } from "next/server";
import { AIRPORT_LIST, generateSchedules } from "@/lib/airlineData";
import { getDb } from "@/lib/mongodb";

export async function POST(request: Request) {
  try {
    const url = new URL(request.url);
    const configuredKey = process.env.SEED_KEY;
    const providedKey = url.searchParams.get("key") || request.headers.get("x-seed-key");

    if (configuredKey && configuredKey !== providedKey) {
      return NextResponse.json({ ok: false, message: "Invalid seed key." }, { status: 401 });
    }

    const weeks = Number(url.searchParams.get("weeks") || "12");
    const safeWeeks = Number.isFinite(weeks) ? Math.min(Math.max(weeks, 2), 26) : 12;
    const schedules = generateSchedules(safeWeeks);
    const db = await getDb();

    await db.collection<any>("airports").deleteMany({});
    await db.collection<any>("schedules").deleteMany({});
    await db.collection<any>("passengers").deleteMany({});

    await db.collection<any>("airports").insertMany(AIRPORT_LIST);
    await db.collection<any>("schedules").insertMany(schedules);

    await db.collection<any>("schedules").createIndexes([
      { key: { origin: 1, destination: 1, departureDateLocal: 1 } },
      { key: { departureUTC: 1 } },
      { key: { "bookings.reference": 1 }, sparse: true },
      { key: { "bookings.email": 1 }, sparse: true },
    ]);
    await db.collection<any>("passengers").createIndex({ email: 1 }, { unique: true });

    return NextResponse.json({
      ok: true,
      message: `Seed completed with ${schedules.length} scheduled flights over ${safeWeeks} weeks.`,
      schedulesInserted: schedules.length,
      weeks: safeWeeks,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message: "Seed failed.",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    message: "Use POST /api/seed to load airports and 12 weeks of scheduled flights.",
  });
}
