import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dairy Flat Air",
  description: "Online booking system for Dairy Flat Airport light jet services.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link className="brand" href="/">
            <span className="brand-mark">DF</span>
            <span>
              <strong>Dairy Flat Air</strong>
              <small>Luxury point-to-point flights</small>
            </span>
          </Link>
          <nav className="main-nav" aria-label="Main navigation">
            <Link href="/search">Search flights</Link>
            <Link href="/bookings">My bookings</Link>
            <Link href="/cancel">Cancel</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <span>Dairy Flat Air booking system</span>
          <span>NZNE hub · Next.js · MongoDB Atlas</span>
        </footer>
      </body>
    </html>
  );
}
