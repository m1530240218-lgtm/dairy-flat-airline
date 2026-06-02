import Link from "next/link";
import { AIRPORT_LIST, ROUTE_GUIDANCE } from "@/lib/airlineData";

export default function HomePage() {
  return (
    <div className="page-stack">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Dairy Flat Airport · NZNE</p>
          <h1>Book light jet services across New Zealand, Chatham Islands and Sydney.</h1>
          <p>
            Search the rolling weekly timetable, choose an available scheduled flight, receive an invoice and manage
            cancellations by booking reference.
          </p>
          <div className="hero-actions">
            <Link className="button primary" href="/search">
              Search flights
            </Link>
            <Link className="button secondary" href="/bookings">
              Find my bookings
            </Link>
          </div>
        </div>
        <div className="hero-card" aria-label="Featured aircraft">
          <span className="badge">Prestige service</span>
          <h2>SyberJet SJ30i</h2>
          <p>6 premium seats · weekly Sydney service · Friday outbound and Sunday return.</p>
          <div className="route-pill">NZNE → YSSY</div>
        </div>
      </section>

      <section className="section-grid two-columns">
        <div className="panel">
          <h2>Weekly timetable guidance</h2>
          <p className="muted">The timetable rolls forward across real calendar dates, not only day names.</p>
          <ul className="check-list">
            {ROUTE_GUIDANCE.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="panel">
          <h2>Airports served</h2>
          <div className="airport-list">
            {AIRPORT_LIST.map((airport) => (
              <div className="airport-row" key={airport.code}>
                <strong>{airport.code}</strong>
                <span>
                  {airport.name}, {airport.city}
                </span>
                <small>{airport.timezoneLabel}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel steps-panel">
        <h2>How it works</h2>
        <div className="steps">
          <div>
            <span>1</span>
            <h3>Search</h3>
            <p>Choose origin, destination and a real date range.</p>
          </div>
          <div>
            <span>2</span>
            <h3>Book</h3>
            <p>Full flights are blocked automatically using aircraft capacity.</p>
          </div>
          <div>
            <span>3</span>
            <h3>Invoice</h3>
            <p>Receive flight price, local departure and arrival times and reference.</p>
          </div>
          <div>
            <span>4</span>
            <h3>Manage</h3>
            <p>Look up passenger bookings or cancel using the reference.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
