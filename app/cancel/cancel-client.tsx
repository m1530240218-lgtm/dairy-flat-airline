"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

type CancelledBooking = {
  reference: string;
  firstName: string;
  lastName: string;
  email: string;
};

type CancelledSchedule = {
  flightNumber: string;
  origin: string;
  destination: string;
  departureDisplay: string;
};

export default function CancelClient({ initialReference }: { initialReference: string }) {
  const [reference, setReference] = useState(initialReference);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("Enter a booking reference to cancel a confirmed booking.");
  const [cancelled, setCancelled] = useState<{ booking: CancelledBooking; schedule: CancelledSchedule } | null>(null);

  async function handleCancel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setCancelled(null);
    setMessage("Cancelling booking...");

    try {
      const response = await fetch(`/api/bookings/${encodeURIComponent(reference.trim())}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not cancel booking.");
      setCancelled({ booking: data.booking, schedule: data.schedule });
      setMessage("Booking cancelled successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not cancel booking.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-stack narrow-page">
      <section className="page-title">
        <p className="eyebrow">Manage booking</p>
        <h1>Cancel a booking</h1>
        <p>Cancellations are processed using the unique booking reference provided on the invoice.</p>
      </section>

      <form className="panel inline-form" onSubmit={handleCancel}>
        <label>
          Booking reference
          <input required value={reference} onChange={(event) => setReference(event.target.value.toUpperCase())} placeholder="DF-20260602-ABC123" />
        </label>
        <button className="button danger" disabled={loading} type="submit">
          {loading ? "Cancelling..." : "Cancel booking"}
        </button>
      </form>

      <div className="notice">{message}</div>

      {cancelled && (
        <section className="panel success-panel">
          <h2>Cancellation summary</h2>
          <p>
            {cancelled.booking.firstName} {cancelled.booking.lastName}'s booking for flight {cancelled.schedule.flightNumber} (
            {cancelled.schedule.origin} → {cancelled.schedule.destination}) on {cancelled.schedule.departureDisplay} has been cancelled.
          </p>
          <Link className="button secondary" href="/search">
            Search for a new flight
          </Link>
        </section>
      )}
    </div>
  );
}
