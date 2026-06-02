"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AIRPORT_LIST, minutesToText } from "@/lib/airlineData";

type Schedule = {
  id: string;
  flightNumber: string;
  aircraftModel: string;
  aircraftRegistration: string;
  origin: string;
  originCity: string;
  originName: string;
  destination: string;
  destinationCity: string;
  destinationName: string;
  capacity: number;
  bookedSeats: number;
  seatsRemaining: number;
  priceNZD: number;
  departureDisplay: string;
  arrivalDisplay: string;
  durationMinutes: number;
};

type BookingForm = {
  title: string;
  firstName: string;
  lastName: string;
  email: string;
};

function todayYmd() {
  return new Date().toISOString().slice(0, 10);
}

function addDaysYmd(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export default function SearchClient() {
  const router = useRouter();
  const [origin, setOrigin] = useState("NZNE");
  const [destination, setDestination] = useState("YSSY");
  const [date1, setDate1] = useState(todayYmd());
  const [date2, setDate2] = useState(addDaysYmd(35));
  const [loading, setLoading] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [message, setMessage] = useState("Use a wider date range for infrequent services such as Sydney, Chatham Islands and Tekapo.");
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
  const [booking, setBooking] = useState<BookingForm>({ title: "Mr", firstName: "", lastName: "", email: "" });

  const destinationOptions = useMemo(() => AIRPORT_LIST.filter((airport) => airport.code !== origin), [origin]);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setSelectedSchedule(null);
    setMessage("Searching scheduled flights...");

    try {
      const params = new URLSearchParams({ orig: origin, dest: destination, date1, date2, passengers: "1" });
      const response = await fetch(`/api/schedules?${params.toString()}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Search failed.");
      setSchedules(data.schedules || []);
      setMessage(data.count ? `${data.count} available scheduled flight(s) found.` : "No available flights found. Try a wider date range or the return direction.");
    } catch (error) {
      setSchedules([]);
      setMessage(error instanceof Error ? error.message : "Search failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedSchedule) return;
    setBookingId(selectedSchedule.id);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduleId: selectedSchedule.id, ...booking }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Booking failed.");
      router.push(`/invoice/${encodeURIComponent(data.booking.reference)}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Booking failed.");
    } finally {
      setBookingId(null);
    }
  }

  return (
    <div className="page-stack narrow-page">
      <section className="page-title">
        <p className="eyebrow">Search and book</p>
        <h1>Find scheduled flights</h1>
        <p>Search by route and calendar date. Only flights with remaining seats are shown.</p>
      </section>

      <form className="panel search-form" onSubmit={handleSearch}>
        <label>
          From
          <select
            value={origin}
            onChange={(event) => {
              const nextOrigin = event.target.value;
              setOrigin(nextOrigin);
              if (nextOrigin === destination) {
                setDestination(AIRPORT_LIST.find((airport) => airport.code !== nextOrigin)?.code || "YSSY");
              }
            }}
          >
            {AIRPORT_LIST.map((airport) => (
              <option value={airport.code} key={airport.code}>
                {airport.code} — {airport.city}
              </option>
            ))}
          </select>
        </label>

        <label>
          To
          <select value={destination} onChange={(event) => setDestination(event.target.value)}>
            {destinationOptions.map((airport) => (
              <option value={airport.code} key={airport.code}>
                {airport.code} — {airport.city}
              </option>
            ))}
          </select>
        </label>

        <label>
          Start date
          <input type="date" value={date1} onChange={(event) => setDate1(event.target.value)} />
        </label>

        <label>
          End date
          <input type="date" value={date2} onChange={(event) => setDate2(event.target.value)} />
        </label>

        <button className="button primary" disabled={loading} type="submit">
          {loading ? "Searching..." : "Search flights"}
        </button>
      </form>

      <div className="notice">{message}</div>

      <section className="results-grid" aria-live="polite">
        {schedules.map((flight) => (
          <article className="flight-card" key={flight.id}>
            <div className="flight-card-top">
              <div>
                <p className="eyebrow">{flight.flightNumber}</p>
                <h2>
                  {flight.origin} → {flight.destination}
                </h2>
              </div>
              <span className={flight.seatsRemaining <= 1 ? "seat-badge warning" : "seat-badge"}>
                {flight.seatsRemaining} seat{flight.seatsRemaining === 1 ? "" : "s"} left
              </span>
            </div>

            <div className="flight-route-line">
              <div>
                <strong>{flight.departureDisplay}</strong>
                <small>{flight.originName}</small>
              </div>
              <span>{minutesToText(flight.durationMinutes)}</span>
              <div>
                <strong>{flight.arrivalDisplay}</strong>
                <small>{flight.destinationName}</small>
              </div>
            </div>

            <div className="flight-meta">
              <span>{flight.aircraftModel}</span>
              <span>{flight.aircraftRegistration}</span>
              <span>NZ${flight.priceNZD.toLocaleString()}</span>
            </div>

            <button className="button secondary full-width" type="button" onClick={() => setSelectedSchedule(flight)}>
              Book this flight
            </button>
          </article>
        ))}
      </section>

      {selectedSchedule && (
        <section className="panel booking-panel">
          <div>
            <p className="eyebrow">Selected flight</p>
            <h2>
              {selectedSchedule.flightNumber}: {selectedSchedule.origin} → {selectedSchedule.destination}
            </h2>
            <p className="muted">
              {selectedSchedule.departureDisplay} · NZ${selectedSchedule.priceNZD.toLocaleString()}
            </p>
          </div>

          <form className="booking-form" onSubmit={handleBooking}>
            <label>
              Title
              <select value={booking.title} onChange={(event) => setBooking({ ...booking, title: event.target.value })}>
                <option>Mr</option>
                <option>Ms</option>
                <option>Mrs</option>
                <option>Miss</option>
                <option>Mx</option>
                <option>Dr</option>
              </select>
            </label>
            <label>
              First name
              <input required value={booking.firstName} onChange={(event) => setBooking({ ...booking, firstName: event.target.value })} />
            </label>
            <label>
              Last name
              <input required value={booking.lastName} onChange={(event) => setBooking({ ...booking, lastName: event.target.value })} />
            </label>
            <label>
              Email
              <input required type="email" value={booking.email} onChange={(event) => setBooking({ ...booking, email: event.target.value })} />
            </label>
            <button className="button primary" disabled={bookingId === selectedSchedule.id} type="submit">
              {bookingId === selectedSchedule.id ? "Creating booking..." : "Confirm booking"}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
