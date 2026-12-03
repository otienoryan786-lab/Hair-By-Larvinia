# Hair by Larvinia

Client website for a Nairobi hair salon. Plain HTML, CSS and JavaScript, no build step.

## Run
Open `index.html`, or use VS Code Live Server.

## Features (Phase 1: front end)
- Welcome flow for new and returning clients
- Services with KES prices, 3D hero and card tilt
- Booking form with 20% M-Pesa deposit and quiet-day rate (Tue to Thu, 10% off)
- Free-visit card (5 stamps = free wash and style) and referral field
- Feedback with star ratings
- Accessible, responsive, reduced-motion friendly

## Phase 2: back end (next)
Set `API_BASE` in `js/app.js`. The server needs:
- `POST /api/stkpush`: validates input, calls Safaricom Daraja STK Push, stores the booking as pending
- `POST /api/mpesa/callback`: Daraja callback that marks the booking paid
- Admin endpoints for bookings, loyalty stamps and reviews
Keep Daraja keys in environment variables, never in front-end code.
# Hair-By-Larvinia
