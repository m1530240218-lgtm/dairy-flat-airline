import { NextResponse } from "next/server";
import { scheduleToPublic } from "@/lib/apiHelpers";
import { getDb } from "@/lib/mongodb";

type RouteContext = {
  params: Promise<{ reference: string }>;
};

function decodeReference(reference: string): string {
  return decodeURIComponent(reference).trim().toUpperCase();
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { reference: rawReference } = await context.params;
    const reference = decodeReference(rawReference);
    const db = await getDb();
    const schedule = await db.collection<any>("schedules").findOne({ "bookings.reference": reference });

    if (!schedule) {
      return NextResponse.json({ ok: false, message: "Booking reference was not found." }, { status: 404 });
    }

    const booking = (schedule.bookings || []).find((item: { reference: string }) => item.reference === reference);
    return NextResponse.json({ ok: true, booking, schedule: scheduleToPublic(schedule) });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message: "Could not fetch booking.",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { reference: rawReference } = await context.params;
    const reference = decodeReference(rawReference);
    const db = await getDb();
    const schedule = await db.collection<any>("schedules").findOne({ "bookings.reference": reference });

    if (!schedule) {
      return NextResponse.json({ ok: false, message: "Booking reference was not found." }, { status: 404 });
    }

    const booking = (schedule.bookings || []).find((item: { reference: string }) => item.reference === reference);
    await db.collection<any>("schedules").updateOne(
      { _id: schedule._id },
      {
        $pull: { bookings: { reference } },
      } as any,
    );

    return NextResponse.json({ ok: true, message: "Booking cancelled.", booking, schedule: scheduleToPublic(schedule) });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message: "Could not cancel booking.",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
