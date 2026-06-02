# Dairy Flat Air — Assignment 2 Submit-Ready Version

This project is a Next.js + MongoDB Atlas web application for the fictitious Dairy Flat Airport airline booking system.

## Included features

- Landing page as the entry point.
- Flight search by origin, destination and real calendar date range.
- Rolling weekly timetable generated for multiple weeks.
- Correct aircraft capacities:
  - SyberJet SJ30i: 6 passengers.
  - Cirrus SF50: 4 passengers.
  - HondaJet Elite: 5 passengers.
- Timezone handling based on the assignment brief:
  - Mainland New Zealand: GMT+12.
  - Chatham Islands: GMT+12:45.
  - Sydney: GMT+10.
- Booking creation with a unique booking reference.
- Capacity protection: booking is rejected when the scheduled flight is full.
- Invoice page showing passenger, flight, price, departure time, arrival time and booking reference.
- Passenger/customer booking lookup by email.
- Booking cancellation by booking reference.
- MongoDB data model using `schedules`, `airports` and `passengers` collections.
- Vercel-ready configuration.

## Pages

| Page | Purpose |
| --- | --- |
| `/` | Landing page |
| `/search` | Search flights and make a booking |
| `/invoice/[reference]` | Invoice / booking confirmation |
| `/bookings` | Find all bookings for a passenger email |
| `/cancel` | Cancel a booking by reference |

## API endpoints

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/ping` | GET | Test MongoDB connection |
| `/api/airports` | GET | Fetch airports and timetable guidance |
| `/api/seed` | POST | Seed airports and 12 weeks of scheduled flights |
| `/api/schedules?date1=2026-06-10&date2=2026-06-30&orig=NZNE&dest=YSSY` | GET | Search scheduled flights |
| `/api/bookings` | POST | Create a booking |
| `/api/bookings?email=passenger@example.com` | GET | Fetch passenger bookings |
| `/api/bookings/[reference]` | GET | Fetch one booking/invoice |
| `/api/bookings/[reference]` | DELETE | Cancel one booking |

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` from `.env.example`:

```bash
cp .env.example .env.local
```

3. Put your real MongoDB Atlas connection string in `.env.local`:

```bash
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@YOUR-CLUSTER.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=dairy_flat_airline
```

4. Run the app:

```bash
npm run dev
```

5. Check the database connection:

```text
http://localhost:3000/api/ping
```

6. Seed the database with scheduled flights:

```bash
curl -X POST http://localhost:3000/api/seed
```

If you set `SEED_KEY`, use:

```bash
curl -X POST "http://localhost:3000/api/seed?key=YOUR_KEY"
```

7. Open the app:

```text
http://localhost:3000
```

## Vercel deployment checklist

1. Push this project to GitHub.
2. Import the GitHub repository into Vercel.
3. Add the same environment variables in Vercel:
   - `MONGODB_URI`
   - `MONGODB_DB`
   - optional `SEED_KEY`
4. Deploy.
5. After deployment, seed the production database once:

```bash
curl -X POST "https://YOUR-VERCEL-URL.vercel.app/api/seed"
```

If `SEED_KEY` is set:

```bash
curl -X POST "https://YOUR-VERCEL-URL.vercel.app/api/seed?key=YOUR_KEY"
```

## Important note

Do not submit the project with the placeholder MongoDB URI. Replace `YOUR-CLUSTER`, `USERNAME` and `PASSWORD` with the real Atlas connection string before testing and deploying.
