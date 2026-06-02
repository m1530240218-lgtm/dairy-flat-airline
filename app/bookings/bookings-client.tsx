"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { minutesToText } from "@/lib/airlineData";

type PassengerBooking = {
  booking: {
    reference: string;
    title: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  schedule: {
    flightNumber: string;
    origin: string;
    destination: string;
    originName: string;
    destinationName: string;
    departureDisplay: string;
    arrivalDisplay: string;
    durationMinutes: number;
    priceNZD: number;
  };
};

export default function BookingsClient() {
  const [email, setEmail] = useState("");
  const [results, setResults] = useState<PassengerBooking[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("Enter the email used for the booking to display all scheduled flights for that passenger.");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("Searching bookings...");

    try {
      const response = await fetch(`/api/bookings?email=${encodeURIComponent(email)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not fetch bookings.");
      setResults(data.bookings || []);
      setMessage(data.count ? `${data.count} booking(s) found.` : "No bookings found for this passenger email.");
    } catch (error) {
      setResults([]);
      setMessage(error instanceof Error ? error.message : "Could not fetch bookings.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-stack narrow-page">
      <section className="page-title">
        <p className="eyebrow">Passenger lookup</p>
        <h1>Find my bookings</h1>
        <p>Display all scheduled flights where a passenger/customer is booked.</p>
      </section>

      <form className="panel inline-form" onSubmit={handleSubmit}>
        <label>
          Passenger email
          <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="passenger@example.com" />
        </label>
        <button className="button primary" disabled={loading} type="submit">
          {loading ? "Searching..." : "Find bookings"}
        </button>
      </form>

      <div className="notice">{message}</div>

      <section className="results-grid">
        {results.map((item) => (
          <article className="flight-card" key={item.booking.reference}>
            <div className="flight-card-top">
              <div>
                <p className="eyebrow">{item.booking.reference}</p>
                <h2>
                  {item.schedule.origin} → {item.schedule.destination}
                </h2>
              </div>
              <span className="seat-badge">{item.schedule.flightNumber}</span>
            </div>
            <div className="flight-route-line">
              <div>
                <strong>{item.schedule.departureDisplay}</strong>
                <small>{item.schedule.originName}</small>
              </div>
              <span>{minutesToText(item.schedule.durationMinutes)}</span>
              <div>
                <strong>{item.schedule.arrivalDisplay}</strong>
                <small>{item.schedule.destinationName}</small>
              </div>
            </div>
            <div className="flight-meta">
              <span>
                {item.booking.title} {item.booking.firstName} {item.booking.lastName}
              </span>
              <span>NZ${item.schedule.priceNZD.toLocaleString()}</span>
            </div>
            <div className="button-row">
              <Link className="button secondary" href={`/invoice/${encodeURIComponent(item.booking.reference)}`}>
                View invoice
              </Link>
              <Link className="button danger" href={`/cancel?reference=${encodeURIComponent(item.booking.reference)}`}>
                Cancel
              </Link>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
