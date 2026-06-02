import { ObjectId } from "mongodb";

export type BookingPayload = {
  reference: string;
  title: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: Date | string;
};

export type DbSchedule = {
  _id: ObjectId | string;
  flightNumber: string;
  routeKey: string;
  aircraftCode: string;
  aircraftModel: string;
  aircraftRegistration: string;
  origin: string;
  originName: string;
  originCity: string;
  originTimezone: string;
  destination: string;
  destinationName: string;
  destinationCity: string;
  destinationTimezone: string;
  capacity: number;
  priceNZD: number;
  departureUTC: Date | string;
  arrivalUTC: Date | string;
  departureDateLocal: string;
  departureTimeLocal: string;
  departureDisplay: string;
  arrivalDateLocal: string;
  arrivalTimeLocal: string;
  arrivalDisplay: string;
  durationMinutes: number;
  bookings?: BookingPayload[];
};

export function createBookingReference(): string {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `DF-${date}-${random}`;
}

export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function scheduleToPublic(doc: DbSchedule | Record<string, any>) {
  const bookings = Array.isArray(doc.bookings) ? doc.bookings : [];
  return {
    id: doc._id.toString(),
    flightNumber: doc.flightNumber,
    routeKey: doc.routeKey,
    aircraftCode: doc.aircraftCode,
    aircraftModel: doc.aircraftModel,
    aircraftRegistration: doc.aircraftRegistration,
    origin: doc.origin,
    originName: doc.originName,
    originCity: doc.originCity,
    originTimezone: doc.originTimezone,
    destination: doc.destination,
    destinationName: doc.destinationName,
    destinationCity: doc.destinationCity,
    destinationTimezone: doc.destinationTimezone,
    capacity: doc.capacity,
    bookedSeats: bookings.length,
    seatsRemaining: doc.capacity - bookings.length,
    priceNZD: doc.priceNZD,
    departureUTC: doc.departureUTC,
    arrivalUTC: doc.arrivalUTC,
    departureDateLocal: doc.departureDateLocal,
    departureTimeLocal: doc.departureTimeLocal,
    departureDisplay: doc.departureDisplay,
    arrivalDateLocal: doc.arrivalDateLocal,
    arrivalTimeLocal: doc.arrivalTimeLocal,
    arrivalDisplay: doc.arrivalDisplay,
    durationMinutes: doc.durationMinutes,
  };
}

export function isValidObjectId(id: string): boolean {
  return ObjectId.isValid(id) && new ObjectId(id).toString() === id;
}
