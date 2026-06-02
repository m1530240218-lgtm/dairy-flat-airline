"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { minutesToText } from "@/lib/airlineData";

type Booking = {
  reference: string;
  title: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string;
};

type Schedule = {
  flightNumber: string;
  aircraftModel: string;
  aircraftRegistration: string;
  origin: string;
  originName: string;
  destination: string;
  destinationName: string;
  departureDisplay: string;
  arrivalDisplay: string;
  durationMinutes: number;
  priceNZD: number;
};

type InvoiceData = {
  booking: Booking;
  schedule: Schedule;
};

export default function InvoiceClient({ reference }: { reference: string }) {
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);
  const [message, setMessage] = useState("Loading invoice...");

  useEffect(() => {
    async function loadInvoice() {
      try {
        const response = await fetch(`/api/bookings/${encodeURIComponent(reference)}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Invoice not found.");
        setInvoice({ booking: data.booking, schedule: data.schedule });
        setMessage("");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Invoice not found.");
      }
    }
    loadInvoice();
  }, [reference]);

  if (!invoice) {
    return (
      <div className="page-stack narrow-page">
        <section className="panel">
          <p>{message}</p>
          <Link href="/search" className="button secondary">
            Back to search
          </Link>
        </section>
      </div>
    );
  }

  const { booking, schedule } = invoice;

  return (
    <div className="page-stack narrow-page">
      <section className="invoice-card">
        <div className="invoice-header">
          <div>
            <p className="eyebrow">Booking confirmed</p>
            <h1>Invoice</h1>
          </div>
          <span className="reference">{booking.reference}</span>
        </div>

        <div className="invoice-grid">
          <div>
            <small>Passenger</small>
            <strong>
              {booking.title} {booking.firstName} {booking.lastName}
            </strong>
            <span>{booking.email}</span>
          </div>
          <div>
            <small>Flight</small>
            <strong>
              {schedule.flightNumber}: {schedule.origin} → {schedule.destination}
            </strong>
            <span>
              {schedule.aircraftModel} · {schedule.aircraftRegistration}
            </span>
          </div>
          <div>
            <small>Departure</small>
            <strong>{schedule.departureDisplay}</strong>
            <span>{schedule.originName}</span>
          </div>
          <div>
            <small>Arrival</small>
            <strong>{schedule.arrivalDisplay}</strong>
            <span>{schedule.destinationName}</span>
          </div>
          <div>
            <small>Duration</small>
            <strong>{minutesToText(schedule.durationMinutes)}</strong>
            <span>Displayed in local airport times</span>
          </div>
          <div>
            <small>Total due</small>
            <strong className="price">NZ${schedule.priceNZD.toLocaleString()}</strong>
            <span>One passenger, taxes included</span>
          </div>
        </div>

        <div className="invoice-actions">
          <Link className="button secondary" href="/search">
            Book another flight
          </Link>
          <Link className="button danger" href={`/cancel?reference=${encodeURIComponent(booking.reference)}`}>
            Cancel this booking
          </Link>
        </div>
      </section>
    </div>
  );
}
