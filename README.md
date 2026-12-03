<<<<<<< HEAD
# Fixwala – complete frontend (customer, technician, admin) (Next.js App Router, TypeScript, Tailwind)

## Setup
```bash
npx create-next-app@latest fixwala --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*"
cd fixwala
# copy the app/, components/ and lib/ folders from this zip over the generated ones
npm run dev
```
Open http://localhost:3000. Demo login: any valid 10-digit mobile number, OTP `123456`.

## Flow
Public browse -> service -> /book/[serviceId] (issue, address, time, review) -> **login opens on "Confirm booking"** -> /booking-success/[id] -> dashboard.
The booking draft is kept in localStorage, so nothing is lost during login.

## Screens
/ (Home), /services, /services/[id], /book/[serviceId] (4 steps), Login + OTP + name (modal),
/booking-success/[id], /dashboard, /bookings, /bookings/[id] (details + tracking + cancel),
/addresses (list, add, edit), /profile

## Replace the demo parts with your backend
- lib/store.tsx: localStorage -> API calls, and a JWT or cookie session
- components/LoginModal.tsx: DEMO_OTP -> real OTP API (MSG91, Twilio)
- bookings/[id]: "Demo: move to next status" button -> remove; status comes from the technician app and admin
- BookFlow: photo upload only lists file names for now
- Brand name and services live in lib/data.ts

## Phase 2 additions
/offers (coupons, public) · coupon field on the booking review step · /bookings/[id]/reschedule · /cancel (with reason) ·
/extra (approve or reject technician quote) · /pay (online or cash, success and failed states) · /invoice (print or save as PDF, 30-day warranty) ·
/review (1-5 stars) · /payments (due and history)

Demo controls on the booking page move the status forward and send an extra quote. Remove them once the technician app exists.
Bill = visiting charge + approved extras - coupon discount (see billOf in lib/store.tsx). Validate coupons and payments on the server.

## Phase 3 (final): notifications, support, technician app, admin panel
Customer: /notifications · /support (raise complaint, see replies and refunds)
Technician (/technician): login (OTP) · dashboard with online toggle and new requests · jobs (Today, Upcoming, Earlier, Completed) ·
job detail (accept or reject, navigate, call, status updates, extra-work quote, cash collection) · earnings · profile
Admin (/admin): login · dashboard · bookings (filter, search) · booking detail (assign technician, cancel) · technicians (approve, block, add) ·
customers · payments (transactions and technician payouts) · complaints and refunds · reports · services (read-only)

## Try the whole loop in one browser
1. Customer: book a service at / (log in with any number, OTP 123456).
2. Admin: /admin/login (any email, password admin123) -> Bookings -> open it -> assign Ramesh Patil.
3. Technician: /technician/login with 9000000001, OTP 123456 -> accept -> update status -> send extra quote -> complete.
4. Customer: approve the quote (notifications will show it), pay, view invoice, rate, or raise a complaint.
5. Admin: reply to the complaint or refund, check Reports, mark the technician payout.
Use separate browser profiles or sign out between roles. All data is in localStorage, so the three apps share it only in the same browser.

## Replace before launch
- lib/store.tsx: localStorage -> real API and database, server sessions or JWT per role
- Admin password (DEMO_ADMIN_PASSWORD) and demo OTP 123456 -> real authentication
- Payments, refunds and payouts are only recorded here. Connect Razorpay and your bank or a payouts API
- Notifications are in-app only. Add WhatsApp or SMS and push on the server
- Not built: technician before/after photo upload, technician document upload, admin editing of services, prices, coupons and slots, live GPS map
=======
# FixWala
Provide AC and Electrician services
>>>>>>> 9723f2289731dc0cc9ca7726e428c96fdc0c05ed
