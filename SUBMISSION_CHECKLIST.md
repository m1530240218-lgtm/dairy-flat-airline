# Submission Checklist

Before submitting, confirm the following:

- [ ] `npm install` completed successfully.
- [ ] `.env.local` contains a real MongoDB Atlas URI.
- [ ] `npm run dev` starts without route handler errors.
- [ ] `/api/ping` returns `ok: true`.
- [ ] `/api/seed` has been called once after connecting MongoDB.
- [ ] `/search` returns scheduled flights for a valid route/date range.
- [ ] A booking can be created and the invoice page appears.
- [ ] A full flight cannot be overbooked.
- [ ] `/bookings` shows all flights booked for a passenger email.
- [ ] `/cancel` cancels a booking by reference.
- [ ] The project is deployed on Vercel and publicly accessible.
- [ ] The submitted document/report includes the Vercel URL if your course requires it.
