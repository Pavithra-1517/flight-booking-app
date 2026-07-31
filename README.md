# SkyRoute — Flight Booking App
  🔗 **Live Demo:** (https://pavithra-1517.github.io/flight-booking-app/)

Full booking flow: one-way / round-trip / multi-city search, filters, seat
selection, baggage add-ons, payment UI, PDF ticket download — now wired to
**live flight search via Duffel** (with automatic fallback to demo data if
the backend isn't running).

## Run it (two terminals)

**Terminal 1 — backend (Duffel proxy):**
```
cd server
npm install
npm start
```
Runs on http://localhost:4000. Your Duffel test token is already in
`server/.env` — don't share that file or commit it anywhere public.

**Terminal 2 — frontend:**
```
npm install
npm run dev
```
Opens on http://localhost:5173 (Vite will print the exact URL).

## Notes

- Search results come from Duffel's **test mode** (Duffel Airways sandbox)
  — realistic-looking but not real airline inventory, and no real money
  ever moves on a test token.
- Prices are converted from Duffel's returned currency to an approximate
  ₹ figure for display (see `server/index.js`, `FX_TO_INR`).
- Seat maps, baggage pricing, and payment are still simulated — Duffel's
  real seat-map/ancillary/payment APIs need airline accreditation and are
  a bigger integration than this scope.
- If the backend isn't running (or Duffel errors), the app automatically
  falls back to the built-in mock flight generator so search never breaks.
