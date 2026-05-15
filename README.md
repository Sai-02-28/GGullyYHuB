# GullyHub — Complete B2B Manufacturing Marketplace

IndiaMART-style B2B SaaS platform with 4 separate actor portals: Buyer, Supplier/Manufacturer, Logistics, and Admin.

---

## Quick Start (Windows 11)

### Prerequisites

- **Node.js** v18+ — https://nodejs.org/en/download
- **PostgreSQL 14+** — https://www.postgresql.org/download/windows/
- **Git** (optional) — https://git-scm.com/download/win

### 1. Setup Backend

Open **Command Prompt** or **PowerShell**:

```cmd
cd gullyhub-v2\apps\backend

:: Install dependencies
npm install

:: Copy environment config
copy .env.example .env
```

Edit `.env` with Notepad:

```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/gullyhub"
JWT_SECRET="change-this-to-a-long-random-string-minimum-32-chars"
PORT=3001
FRONTEND_URL="http://localhost:3000"
```

```cmd
:: Create database tables
npx prisma migrate dev --name init

:: Seed demo data
npx prisma db seed

:: Start backend server
npm run start:dev
```

Backend will be running at: http://localhost:3001
Swagger API docs: http://localhost:3001/api/docs

### 2. Setup Frontend

Open a **second** Command Prompt window:

```cmd
cd gullyhub-v2\apps\frontend

:: Install dependencies
npm install

:: Copy environment config
copy .env.example .env.local
```

Edit `.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

```cmd
:: Start frontend
npm run dev
```

Frontend will be running at: http://localhost:3000

---

## Demo Login Credentials

| Role      | Email                       | Password    | Portal               |
| --------- | --------------------------- | ----------- | -------------------- |
| Admin     | admin@gullyhub.com          | password123 | /admin/dashboard     |
| Buyer     | rohit@techcorp.com          | password123 | /buyer               |
| Supplier  | supplier@precisionmetal.com | password123 | /supplier/dashboard  |
| Logistics | ops@delhivery-gh.com        | password123 | /logistics/dashboard |

---

## How to Login (Role Selection Flow)

1. Visit http://localhost:3000/auth/login
2. **Step 1**: A role selection card popup appears — choose your role (Buyer / Supplier / Logistics / Admin)
3. Demo credentials are auto-filled for the selected role
4. **Step 2**: Enter email/password and click Sign In
5. A success popup appears, then you are automatically redirected to the correct portal

---

## Architecture

```
gullyhub-v2/
├── apps/
│   ├── backend/      → NestJS REST API (port 3001)
│   │   ├── src/
│   │   │   ├── auth/                   JWT login, register, guards
│   │   │   ├── enquiries/              RFQ creation, matching engine
│   │   │   ├── manufacturers/          Supplier CRUD, approve/reject
│   │   │   ├── quotes/                 Quote submit, accept, reject
│   │   │   ├── messages/               Conversations and chat
│   │   │   ├── shipments/              Shipment requests + transport quotes
│   │   │   ├── tickets/                Support ticket lifecycle
│   │   │   ├── notifications/          In-app + email notifications
│   │   │   ├── dashboard/              Admin KPI aggregates
│   │   │   ├── audit-logs/             Platform action logging
│   │   │   ├── categories/             Industry→Category→Capability tree
│   │   │   ├── supplier-portal/        Supplier-specific endpoints
│   │   │   └── logistics-portal/       Logistics + admin endpoints
│   │   └── prisma/
│   │       ├── schema.prisma           All 16 database models
│   │       └── seed.ts                 Demo data for all 4 roles
│   └── frontend/     → Next.js 14 App Router (port 3000)
│       └── src/app/
│           ├── page.tsx                Public landing page
│           ├── auth/login/             2-step role-based login
│           ├── rfq/                    Full RFQ form with city autocomplete
│           ├── manufacturers/          Browse verified suppliers
│           ├── about/, help/, listing/ Static public pages
│           ├── buyer/                  Buyer portal (8 pages)
│           ├── supplier/               Supplier portal (6 pages)
│           ├── logistics/              Logistics portal (5 pages)
│           └── admin/                  Admin panel (10 pages)
```

---

## Feature Guide — Page by Page, Actor by Actor

---

# 🌐 PUBLIC PAGES

## Landing Page ( / )

**What you see:**

- Sticky navbar with GullyHub logo, city autocomplete search, nav links, Sign In, List Your Business
- Phone popup (appears after 3.5s) — enter mobile to capture lead
- Hero search form — fill product + category + quantity → creates a DRAFT enquiry in DB → redirects to /rfq with pre-filled data
- Latest Requirements feed — live RFQs from DB
- Categories grid — click any category → goes to /manufacturers filtered
- Industries section — 56 industries
- Verified Manufacturers carousel
- How It Works, Resources, Pricing CTA

**Interactions:**

- Hero form "Search Suppliers" button → POST /enquiries (draft) → redirect to /rfq?id=xxx
- "Browse Manufacturers" → /manufacturers
- "List Your Business" → /profile (supplier registration)
- Location field → City autocomplete (75+ Indian cities, debounced 150ms)
- Navbar "Sign In" → /auth/login
- Notification bell → Shows in-app notifications if logged in

## RFQ Page ( /rfq )

**What you see:** Full requirement form pre-filled from hero draft

**Interactions:**

- Location field has city autocomplete
- Budget range (min/max), delivery date, full description
- Submit → PATCH /enquiries/:id/complete → Matching Engine runs → status becomes MATCHED
- Matching Engine finds approved suppliers in same category+city, notifies them by email
- Success screen → buyer can go to their dashboard

## Manufacturers Page ( /manufacturers )

**What you see:** Grid of approved suppliers with search and filter

- Search by name, location, category
- Filter by industry
- Each card: company name, location, categories, rating, TrustSeal badge, Contact button

**Interactions:**

- "Contact Supplier" → opens enquiry form → creates RFQ targeting that supplier
- Click card → supplier detail view
- Search/filter → GET /manufacturers?search=...&status=APPROVED

## Auth/Login Page ( /auth/login )

**Step 1:** Role selection card popup — 4 roles with icons and descriptions
**Step 2:** Email + password form with eye toggle

- Demo credentials auto-filled when role selected
- Sign In → POST /auth/login → JWT stored in cookie + localStorage
- Success popup → role-based redirect (Buyer→/buyer, Supplier→/supplier/dashboard, Logistics→/logistics/dashboard, Admin→/admin/dashboard)

---

# 🔵 BUYER PORTAL ( /buyer/\* )

## Buyer Dashboard ( /buyer )

**What you see:**

- Profile strength meter (0-100%)
- Recent enquiries with status badges (DRAFT/NEW/MATCHED/IN_PROGRESS/CLOSED)
- Quick stats: Total RFQs, Active, Quotes Received
- Category browse shortcuts
- Featured manufacturers grid
- Quick action buttons

**Interactions:**

- "Post New RFQ" button → opens inline modal or goes to /rfq
- Click enquiry card → /buyer/enquiries/:id (quote comparison)
- "Chat with Supplier" button on quote card → opens /buyer/messages
- Browse categories → /manufacturers filtered
- Profile strength bar → shows which sections are incomplete

**Cross-actor effect:** Each RFQ you submit appears in Admin panel under Enquiries, and matched suppliers see it in their Enquiries page.

## My Enquiries ( /buyer/enquiries )

**What you see:** All your RFQs in a table with status, dates, match count, quote count

**Interactions:**

- Filter by status (NEW, MATCHED, IN_PROGRESS, CLOSED)
- Search by product name
- Click row → detail view with all quotes from that enquiry
- "Update Status" button (for DRAFT enquiries) → PATCH /enquiries/:id/complete
- Delete DRAFT enquiry → DELETE /enquiries/:id
- "View Quotes" → /buyer/quotes?enquiryId=xxx

**Status flow:** DRAFT → NEW (submitted) → MATCHED (suppliers found) → IN_PROGRESS (quotes received) → CLOSED

## Quote Comparison ( /buyer/quotes )

**What you see:** All quotes for your enquiries, side-by-side comparison cards

Each card shows:

- Supplier name, rating, location, TrustSeal badge, GST verification
- Quote amount (₹), delivery days, valid until date, notes
- "Accept" button (green), "Reject" button (red), "Chat" button (blue)

**Interactions:**

- Accept quote → PATCH /quotes/:id/status (ACCEPTED) → enquiry status → IN_PROGRESS → Supplier notified
- Reject quote → PATCH /quotes/:id/status (REJECTED)
- Chat → opens/creates conversation with that supplier → /buyer/messages
- Filter by enquiry via dropdown
- Sort by price / delivery days / rating

**Cross-actor effect:** When you accept a quote, the Supplier sees their quote status change to ACCEPTED in /supplier/quotes. Admin can see all quote actions in /admin/quotes.

## Messages ( /buyer/messages )

**What you see:** Split-pane chat interface

- Left: conversation list with supplier name, last message, timestamp
- Right: message thread with timestamps, sent/received styling

**Interactions:**

- Click conversation → loads full message history (GET /messages/:conversationId)
- Type + press Enter or click Send → POST /messages/:conversationId
- Messages auto-refresh every 3 seconds (polling)
- Each conversation is linked to a specific enquiry/quote

**Cross-actor effect:** The same conversation appears on the Supplier's /supplier/messages page in real-time.

## My Profile ( /buyer/profile )

**What you see:** 4 tabbed sections:

1. **Primary Details** — name, email, phone
2. **Address** — street, city, state, pincode
3. **Business Info** — company name, GSTIN, business type, annual purchase value
4. **Notification Settings** — toggles for Email, SMS, App notifications; per-event toggles

**Interactions:**

- Edit any field → Save Changes → PATCH /buyer-profile/:id
- Profile strength meter updates live as you fill sections
- Notification toggles → PATCH /buyer-profile/:id/notifications

## Know Your Seller ( /buyer/seller-verification )

**What you see:** Search bar + verification results

**Interactions:**

- Enter supplier company name, GST number, phone, or email → GET /manufacturers?search=...
- Results show: TrustSeal badge, verification status, GST verified tick, rating, certifications, year established
- Click "View Full Profile" → supplier detail page

## Payment Protection ( /buyer/payment-protection )

**What you see:** Information page about GullyHub's payment protection policy

- Coverage rules, eligible transaction types, claim process steps, FAQs
- "File a Claim" CTA button

**Interactions:**

- "File a Claim" → opens ticket creation form → POST /tickets with category=PAYMENT
- Claim ticket appears in /buyer/tickets for tracking

## Ship With GullyHub ( /buyer/shipping )

**What you see:** 3-tab form (Full Truck Load / Part Truck Load / Courier)

**Full Truck Load fields:** Origin, Destination, Weight (tonnes), Dimensions, Pickup Date, Contact
**Part Truck Load fields:** Same + load type
**Courier fields:** Weight (kg), Package count, dimensions, fragile checkbox

**Interactions:**

- Submit form → POST /shipments → creates ShipmentRequest in DB
- System auto-generates 4 transport provider quotes (DHL, DTDC, Blue Dart, Delhivery)
- "Compare Quotes" section appears below with carrier, price, ETA, "Book" button
- Book → PATCH /shipments/:id/book/:quoteId → status: BOOKED → Logistics provider notified

**Cross-actor effect:** Shipment request appears in Logistics portal under "Available Shipments". Logistics providers can bid. Admin sees it in /admin/dashboard stats.

## Support Tickets ( /buyer/tickets )

**What you see:** Ticket list + create ticket button

**Interactions:**

- "New Ticket" → form with Subject, Category (Payment/Shipping/Quality/General), Priority, Description
- Submit → POST /tickets → creates ticket with OPEN status
- Click ticket → thread view showing all replies
- Status badge: OPEN → IN_PROGRESS → RESOLVED → CLOSED
- Admin replies appear here in real time

**Cross-actor effect:** Ticket appears in Admin panel /admin/tickets. Admin can reply and update status.

---

# 🟡 SUPPLIER / MANUFACTURER PORTAL ( /supplier/\* )

## Supplier Dashboard ( /supplier/dashboard )

**What you see:**

- Welcome message with company name, location, approval status badge
- 4 stat cards: Enquiries Received, Quotes Submitted, Quotes Accepted, Pending Quotes
- Recent Enquiries table with "Quote Now" buttons
- Performance panel: Conversion Rate bar, Rating, Total Orders

**Interactions:**

- "Quote Now" on enquiry card → opens /supplier/enquiries → submit quote modal
- "View & Edit Profile" → /supplier/profile
- If status is PENDING: yellow approval warning banner with link to complete profile

**Cross-actor effect:** Stats update as buyers submit enquiries and accept quotes.

## Enquiries ( /supplier/enquiries )

**What you see:** All RFQs matched to your capabilities

Each card shows:

- Enquiry number, requirement, category, quantity
- Buyer location, budget range, delivery date
- Status badge (NEW/MATCHED/IN_PROGRESS/CLOSED)
- "Submit Quote" button (if no quote yet) or your submitted quote amount

**Filter tabs:** All / Pending (no quote) / Quoted

**Interactions:**

- Click "Submit Quote" → opens Quote Modal:
  - Quote Amount (₹) — required
  - Delivery Days
  - Description/notes
  - Valid Until date
  - Submit → POST /supplier/quotes/:enquiryId
- Expanding a card shows buyer contact details if available

**Cross-actor effect:** Your submitted quote appears immediately in:

- The buyer's /buyer/quotes comparison page
- Admin's /admin/quotes page
- Your own /supplier/quotes page

## My Quotes ( /supplier/quotes )

**What you see:** All quotes you have submitted with status tracking

Each row: Enquiry number, requirement, your quote amount, delivery days, status badge, submitted date

**Status flow:** PENDING (submitted) → VIEWED (buyer opened it) → ACCEPTED (buyer chose you) → REJECTED / EXPIRED

**Cross-actor effect:** When buyer accepts your quote, status changes to ACCEPTED here and your dashboard "Accepted Quotes" count increases.

## Lead Manager ( /supplier/leads )

**What you see:** Full CRM pipeline view of all your enquiry leads

**Status columns:** NEW → VIEWED → REPLIED → NEGOTIATING → WON → LOST

**Features:**

- Search leads by requirement or enquiry number
- Filter by status
- Revenue tracking: "Won Revenue" total
- Expand any lead card to:
  - See full buyer details (email, phone)
  - Update lead status
  - Email/Call buyer directly (opens mailto/tel)

**Interactions:**

- Status is stored locally in your browser (localStorage) — persists between sessions
- "Email Buyer" → opens email client
- "Call Buyer" → opens phone dialer

## Messages ( /supplier/messages )

**What you see:** Same split-pane chat as buyer side

**Interactions:**

- All conversations with buyers linked to enquiries
- Send message → POST /messages/:conversationId
- Polling every 3 seconds

## Profile ( /supplier/profile )

**What you see:** Company profile form + performance stats + approval status

**Sections:**

- Basic Information: Company Name, Contact Person, Email, Phone, Location, GST, Website
- Company Description (textarea)
- Year Established, Employee Count
- Performance stats: Rating, Total Orders, TrustSeal status
- Approval status banner

**Interactions:**

- Edit fields → Save Changes → PATCH /supplier/profile
- Changes reflect in manufacturer listings (after admin sees updated profile)
- TrustSeal status shown (assigned by admin after verification)

---

# 🚚 LOGISTICS PORTAL ( /logistics/\* )

## Logistics Dashboard ( /logistics/dashboard )

**What you see:**

- 4 stat cards: Total Quotes, Active Shipments, Delivered, Revenue (₹)
- Recent Shipments list with status and route
- Quick action links
- Provider details panel (vehicle types, service areas, rating)

**Cross-actor effect:** Revenue updates when buyer marks shipment as received/delivered.

## Shipments ( /logistics/shipments )

**What you see:** 2 tabs — "Available Requests" and "My Shipments"

**Available Requests:**

- All shipments with status PENDING or QUOTED
- Shows: type (Full Truck/Part Truck/Courier), origin→destination, weight, pickup date, contact name
- "Submit Quote" button on each

**My Shipments:**

- Shipments where you have submitted a quote
- Shows your quote amount and whether it was selected
- Selected quotes shown with ✅ SELECTED badge

**Interactions:**

- "Submit Quote" → modal with Amount (₹), Estimated Days, Notes → POST /logistics/shipments/:id/quote
- If your quote is selected by buyer → status changes to BOOKED → appears in Tracking

## Tracking ( /logistics/tracking )

**What you see:** Two-panel view

- Left: List of your active shipments (click to select)
- Right: Step-by-step status stepper + tracking log timeline

**Status stepper:** PENDING → QUOTED → BOOKED → PICKED → IN_TRANSIT → DELIVERED

**Interactions:**

- Select shipment → "Update Status" button appears
- Click "Update Status" → modal with:
  - New Status dropdown
  - Current Location (e.g., "Mumbai Sorting Hub")
  - Notes
- Submit → POST /logistics/shipments/:id/tracking → creates TrackingLog entry → updates shipment status
- Timeline log shows all updates with timestamp, location, status icon

**Cross-actor effect:** Status updates appear in buyer's /buyer/shipping page for that shipment. Admin sees current status in dashboard.

## My Quotes ( /logistics/quotes )

**What you see:** All transport quotes you've submitted

Each row: Shipment route, type, your quote amount, estimated days, notes, selection status

**Cross-actor effect:** When buyer books your quote, isSelected becomes true here and revenue counter updates.

## Profile ( /logistics/profile )

**What you see:** Transporter Profile form (as seen in the screenshot provided)

**Sections:**

1. **Professional Details:**
   - Company Name, Contact Person
   - Operational City, Experience (Years)
   - Fleet Size, Contact Number
2. **Services Offered:** Multi-select chips for service types
   - Full Truck Load, Part Truck Load, Parcel Delivery, Container Movement, Cold Storage, Warehousing
3. **Account Documents** panel (right side):
   - GST Certificate (Verified / Review Required)
   - PAN Card
   - Vehicle List (Excel)
   - Upload New Document button

**Interactions:**

- Edit any field → Save → PATCH /logistics/profile
- Document uploads (UI only in demo — hook up to file storage in production)

---

# 🔴 ADMIN PANEL ( /admin/\* )

## Dashboard ( /admin/dashboard )

**What you see:**

- 5 KPI stat cards: Total Manufacturers, Pending Approvals (BLINKING orange if > 0), Active Manufacturers, Total Enquiries, Open Tickets
- Recent Manufacturers table (last 5 registrations) with Approve/Reject buttons
- Recent Enquiries table (last 5 submitted RFQs)

**Interactions:**

- Approve button → PATCH /manufacturers/:id/status (APPROVED) → sends email to manufacturer → manufacturer goes live
- Reject button → modal for rejection reason → PATCH /manufacturers/:id/status (REJECTED) → sends notification
- Pending Approvals card pulses orange when count > 0
- Click any row → navigates to detail page

**Cross-actor effect:** Approving a manufacturer makes them visible in /manufacturers and eligible for enquiry matching.

## Users ( /admin/users )

**What you see:** All platform users in a table

Columns: Name, Email, Role badge (BUYER/MANUFACTURER/LOGISTICS/ADMIN), Status (Active/Inactive), Joined Date, Actions

**Interactions:**

- Search by name or email
- Filter by role
- Toggle Active/Inactive → PATCH /users/:id/status
- Change Role → PATCH /users/:id/role
- Deactivated users cannot log in

## Manufacturers ( /admin/manufacturers )

**What you see:** All supplier registrations with approval workflow

**Filter tabs:** All / Pending / Approved / Rejected

**Interactions:**

- Search by name, email, location
- Click row → /admin/manufacturers/:id (full profile)
- Approve → status: APPROVED → manufacturer email notification sent → goes live on platform
- Reject → modal → reason logged → manufacturer notified
- View GST, certifications, categories, capabilities

## Enquiries ( /admin/enquiries )

**What you see:** All platform RFQs (excluding DRAFT status)

Columns: Enquiry #, Requirement, Category/Industry, Buyer, Location, Status, Matched Suppliers, Date

**Interactions:**

- Search by requirement, enquiry number, buyer name
- Filter by status
- Click row → /admin/enquiries/:id (full detail with timeline)
- Update status dropdown → PATCH /enquiries/:id/status
- Timeline view: see when enquiry was created, matched, quotes received

## Quote Management ( /admin/quotes )

**What you see:** All quotes from all manufacturers across all enquiries

Columns: Enquiry #, Manufacturer, Location, Rating, Amount, Delivery Days, Valid Until, Status, Submitted Date

**Interactions:**

- Filter by Enquiry using dropdown (loads all enquiry numbers)
- Stats: Total Quotes, Accepted, Pending
- Read-only audit view — admin cannot modify quotes but can track all activity

## Categories ( /admin/categories )

**What you see:** 3-step wizard — Industry → Category → Capability

**Step 1 — Select Industry:**

- List of all industries with edit/delete buttons
- "Add Industry" form at bottom
- Must select an industry FIRST before adding categories (warning shown if skipped)

**Step 2 — Add Category:**

- Dropdown shows categories for selected industry only (no cross-contamination)
- Add new category under selected industry
- Edit/delete existing categories

**Step 3 — Add Capability:**

- Dropdown shows capabilities for selected category only
- Add capabilities that suppliers can select in their profile

**Interactions:**

- All changes → POST/PATCH/DELETE /industries, /categories, /capabilities
- Changes reflect immediately in RFQ form dropdowns, supplier profile category selection

## Support Tickets ( /admin/tickets )

**What you see:** All platform support tickets

**List view columns:** Ticket #, Subject, User, Category, Priority badge (URGENT flashes red), Status, Created Date

**Interactions:**

- Click ticket → full thread view
- Read full description and all user messages
- Type reply in text area → Submit → POST /tickets/:id/response → user sees reply in their ticket
- "Admin Response" label shown on admin replies
- Update status via dropdown: OPEN → IN_PROGRESS → RESOLVED → CLOSED
- Status change sends notification to user

## Logistics Providers ( /admin/logistics )

**What you see:** All registered logistics providers

Columns: Company, Contact, Location, Vehicle Types, Rating, Status, Actions

**Interactions:**

- Approve → PATCH /logistics-admin/:id/status → provider can now bid on shipments
- Reject → provider cannot access logistics portal features
- Search by company name or email

## Audit Logs ( /admin/audit-logs )

**What you see:** Complete chronological record of all platform actions

Columns: Time, User (name + role), Action (CREATE/UPDATE/DELETE/APPROVE/REJECT/LOGIN), Entity, Entity ID, Details

**Interactions:**

- Filter by entity type (Manufacturer, Enquiry, Quote, Ticket...)
- Pagination (20 per page)
- Color-coded action badges: Green=CREATE, Blue=UPDATE, Red=DELETE, Purple=APPROVE
- Details column shows JSON diff of what changed

## System Health ( /admin/system )

**What you see:** Real-time system engine status monitor

**Panels:**

- Matching Engine status — shows last run, success rate
- Notification Engine — email queue status
- Database — connection status, table counts
- API Health — endpoint response times

## Settings ( /admin/settings )

**What you see:** Admin profile management + system config

**Sections:**

- Profile: Name, Email — PATCH /users/me
- Security: Change Password (current + new + confirm)
- Notification Preferences: which events trigger emails to admin
- System Config: platform name, contact email, support phone

---

## System Engines (Backend — No UI)

### Matching Engine

Runs automatically when buyer completes RFQ (PATCH /enquiries/:id/complete):

1. Reads enquiry's categoryId and location
2. Finds all APPROVED manufacturers with matching category capability
3. Scores by location: same city = +40 points, any location = +10 points base
4. Creates EnquiryManufacturer records for top matches
5. Updates enquiry status: NEW → MATCHED
6. Sends email notification to each matched manufacturer
7. Sends acknowledgement email to buyer

### Notification Engine

Triggers on:

- New enquiry matched → email to each matched supplier
- Quote submitted → in-app notification to buyer
- Quote accepted → email to supplier
- Manufacturer approved → email to manufacturer
- Ticket reply → in-app notification to ticket owner

### Audit Engine

Automatically logs on:

- Any admin approve/reject action
- User role changes
- Status updates on enquiries, quotes, tickets

---

## Troubleshooting (Windows 11)

**"Cannot find module" error:**

```cmd
cd apps\backend && npm install
cd ..\frontend && npm install
```

**Prisma migration fails:**

- Ensure PostgreSQL is running (check Services in Task Manager)
- Verify DATABASE_URL password in .env matches your PostgreSQL password

**Port already in use:**

```cmd
:: Kill process on port 3001
netstat -ano | findstr :3001
taskkill /PID <PID_NUMBER> /F
```

**JWT token errors (401):**

- Clear browser cookies and localStorage
- Re-login at /auth/login

**Supplier sees no enquiries:**

- Supplier profile must be APPROVED by admin first
- Go to /admin/manufacturers → find the supplier → click Approve
- Supplier must have at least one category/capability set in their profile

**Buyer actions not showing in admin:**

- Check browser console for API errors
- Verify NEXT_PUBLIC_API_URL in frontend .env.local points to correct backend port
- Ensure backend is running (should see requests in backend terminal)

---

## API Quick Reference

All routes: `http://localhost:3001/api`
Swagger docs: `http://localhost:3001/api/docs`

| Module           | Key Endpoints                                                                                                   |
| ---------------- | --------------------------------------------------------------------------------------------------------------- |
| Auth             | POST /auth/login, POST /auth/register                                                                           |
| Enquiries        | POST /enquiries, PATCH /enquiries/:id/complete, GET /enquiries                                                  |
| Quotes           | POST /quotes, PATCH /quotes/:id/status, GET /quotes                                                             |
| Messages         | GET /messages/conversations, POST /messages/:id                                                                 |
| Shipments        | POST /shipments, POST /shipments/:id/quotes                                                                     |
| Tickets          | POST /tickets, POST /tickets/:id/response                                                                       |
| Supplier Portal  | GET /supplier/dashboard, GET /supplier/enquiries, POST /supplier/quotes/:id                                     |
| Logistics Portal | GET /logistics/shipments/available, POST /logistics/shipments/:id/quote, POST /logistics/shipments/:id/tracking |
| Admin            | GET /dashboard, PATCH /manufacturers/:id/status, GET /audit-logs                                                |

sharingan

**Detailed Changes Applied (summary of repository edits made so far)**

- **apps/backend - Authentication**: Updated `auth.service.ts` to enforce `user.isActive` during validation; `register` now leaves `MANUFACTURER` and `LOGISTICS` accounts inactive by default so admin approval is required. (files changed: `apps/backend/src/auth/auth.service.ts`)

- **apps/backend - Manufacturers & Logistics approvals**: Approve endpoints now set the linked `User.isActive = true` when an admin approves a manufacturer or logistics provider. Approval handlers also trigger notifications. (files changed: `apps/backend/src/manufacturers/manufacturers.service.ts`, `apps/backend/src/logistics-portal/logistics-admin.controller.ts`)

- **apps/backend - Notifications**: Expanded `NotificationsService` with `sendLogisticsApproved`, and ensured approval flows call notification methods; email sending uses the mock `EmailService` which logs templates (files changed: `apps/backend/src/notifications/notifications.service.ts`, `apps/backend/src/notifications/email.service.ts`).

- **apps/backend - Supplier quote flow**: `supplier-portal.service.ts` updated so supplier quote submissions try to notify the buyer by `buyer.userId` (or look up buyer by email) and fall back to notifying manufacturer if no buyer user exists. This ensures buyers receive in-app notifications when quotes are submitted. (files changed: `apps/backend/src/supplier-portal/supplier-portal.service.ts`)

- **apps/backend - Logistics transport quotes**: `logistics-portal.service.ts` updated so transport quotes create buyer notifications when a shipment quote is submitted. Also fixed DI by importing `NotificationsModule` into the logistics module. (files changed: `apps/backend/src/logistics-portal/logistics-portal.service.ts`, `apps/backend/src/logistics-portal/logistics-portal.module.ts`)

- **apps/backend - Enquiries / Matching**: `enquiries.service.ts` ensures matching runs only against `ApprovalStatus.APPROVED` manufacturers, creates `enquiry_manufacturers` join rows, marks enquiries as `MATCHED`, and notifies matched manufacturers; buyer acknowledgement emails are logged via `EmailService` when buyer email is present. (files changed: `apps/backend/src/enquiries/enquiries.service.ts`)

- **apps/backend - Prisma / DB**: Confirmed migration present under `prisma/migrations/20260504065120_init`; generated Prisma client (`npx prisma generate`), ran `npx prisma migrate` (no pending migrations), and ran the seed script to populate demo data (`prisma/seed.ts`). Resolved a file-lock issue on Windows (OneDrive/node processes) that prevented early `prisma generate` runs. (files inspected: `apps/backend/prisma/schema.prisma`, `apps/backend/prisma/migrations/*`, `apps/backend/prisma/seed.ts`)

- **apps/frontend - Runtime & UI fixes**: Moved the `'use client'` directive to the top of `apps/frontend/src/app/buyer/quotes/page.tsx` to fix the Next.js runtime error. Adjusted markup/CSS for `AdminSidebar.tsx` to correct chevron alignment in the admin panel. (files changed: `apps/frontend/src/app/buyer/quotes/page.tsx`, `apps/frontend/src/components/layout/AdminSidebar.tsx`)

- **Scripts & E2E automation added/updated**: Added and improved local test scripts to verify end-to-end flows: `scripts/e2e.js`, `scripts/submit-quote.js`, `scripts/logistics-e2e.js`, `scripts/find-enquiry.js`, `scripts/recomplete.js`, `scripts/check-supplier.js`, `scripts/e2e-step2.js`. `scripts/e2e.js` was patched to handle existing users (409 on register) by falling back to login and to correctly obtain manufacturer/enquiry IDs before submitting quotes. (files changed: `scripts/*.js`)

- **TypeScript & DI fixes**: Fixed TypeScript errors in `logistics-admin.controller.ts` (incorrect property usage) and resolved a Nest DI issue by importing `NotificationsModule` into `LogisticsPortalModule`. (files changed: `apps/backend/src/logistics-portal/*`)

- **Local run/verification performed**:
  - Stopped background Node/OneDrive processes to allow Prisma client regeneration on Windows.
  - Ran `npx prisma generate`, `npx prisma migrate` (status OK), `npx ts-node prisma/seed.ts` (seed populated demo data).
  - Started backend dev server (`npm run start:dev`) and frontend (`npm run dev`) locally.
  - Executed E2E script `node scripts/e2e.js` to simulate register → approve → complete enquiry → matching → supplier quote → buyer notification; the script created drafts, completed an enquiry, matched manufacturers, submitted a supplier quote, and verified buyer notifications were created in DB.

- **Known caveats & recommended next steps**:
  - Email sending is still a mock logger; configure a real SMTP/transactional provider for production.
  - Admin approval gating for `MANUFACTURER` and `LOGISTICS` is enforced — make sure admins approve new provider accounts before expecting them to login.
  - In-app notifications require a `User` record for the buyer; when only a buyer email exists, the system will attempt a lookup and fall back if needed.
  - Add CI integration and automated integration tests for matching/notification flows to prevent regressions.
  - Consider running broader stress tests for race conditions around matching and concurrent quote submissions.

If you want this summary trimmed, expanded, or moved into a changelog file, tell me where to put it.

backend -
Stop-Process -Id (Get-NetTCPConnection -LocalPort 3001).OwningProcess -Force
