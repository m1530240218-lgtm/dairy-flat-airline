import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { createBookingReference, isValidObjectId, normaliseEmail, scheduleToPublic } from "@/lib/apiHelpers";
import { getDb } from "@/lib/mongodb";

type BookingRequest = {
  scheduleId?: string;
  title?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
};

function cleanName(value: unknown): string {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = normaliseEmail(searchParams.get("email") || "");

    if (!isEmail(email)) {
      return NextResponse.json({ ok: false, message: "Enter a valid passenger email address." }, { status: 400 });
    }

    const db = await getDb();
    const docs = await db
      .collection<any>("schedules")
      .find({ "bookings.email": email })
      .sort({ departureUTC: 1 })
      .toArray();

    const bookings = docs.flatMap((doc) => {
      const schedule = scheduleToPublic(doc);
      const matchingBookings = (doc.bookings || []).filter((booking: { email: string }) => booking.email === email);
      return matchingBookings.map((booking: unknown) => ({ booking, schedule }));
    });

    return NextResponse.json({ ok: true, count: bookings.length, bookings });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message: "Could not fetch passenger bookings.",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as BookingRequest;
    const scheduleId = cleanName(body.scheduleId);
    const title = cleanName(body.title || "Mx");
    const firstName = cleanName(body.firstName);
    const lastName = cleanName(body.lastName);
    const email = normaliseEmail(body.email || "");

    if (!isValidObjectId(scheduleId)) {
      return NextResponse.json({ ok: false, message: "Invalid scheduled flight." }, { status: 400 });
    }
    if (!firstName || !lastName || !isEmail(email)) {
      return NextResponse.json({ ok: false, message: "First name, last name and a valid email are required." }, { status: 400 });
    }

    const db = await getDb();
    const scheduleObjectId = new ObjectId(scheduleId);
    const reference = createBookingReference();
    const booking = {
      reference,
      title,
      firstName,
      lastName,
      email,
      createdAt: new Date(),
    };

    const result = await db.collection<any>("schedules").updateOne(
      {
        _id: scheduleObjectId,
        $expr: {
          $lt: [{ $size: { $ifNull: ["$bookings", []] } }, "$capacity"],
        },
      },
      {
        $push: { bookings: booking },
      } as any,
    );

    if (result.matchedCount === 0) {
      const existing = await db.collection<any>("schedules").findOne({ _id: scheduleObjectId });
      if (!existing) {
        return NextResponse.json({ ok: false, message: "Scheduled flight was not found." }, { status: 404 });
      }
      return NextResponse.json({ ok: false, message: "This scheduled flight is already full." }, { status: 409 });
    }

    await db.collection<any>("passengers").updateOne(
      { email },
      {
        $set: { title, firstName, lastName, email, updatedAt: new Date() },
        $setOnInsert: { createdAt: new Date() },
      },
      { upsert: true },
    );

    const updated = await db.collection<any>("schedules").findOne({ _id: scheduleObjectId });
    return NextResponse.json({ ok: true, booking, schedule: updated ? scheduleToPublic(updated) : null });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message: "Could not create booking.",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
