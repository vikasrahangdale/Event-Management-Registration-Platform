# EventPulse — Event Management & Registration SaaS Platform

EventPulse is a full-stack, multi-tenant event management and registration platform where organizations can create events, design custom multi-section landing pages without writing code, configure dynamic registration forms, manage free ticket categories with seat/date limits, and allow visitors to register and receive downloadable QR passes. It also includes a separate Super Admin Console for platform-wide governance and moderation.

---

## Tech Stack & Design Rationale

| Layer | Technology | Why It Was Chosen |
|---|---|---|
| **Frontend UI** | React 19 + Vite + Tailwind CSS v4 | Fast hot-reload DX, component reusability across builders and public views, and consistent utility-first responsive styling with light/dark theme tokens. |
| **Routing & State** | React Router DOM + Context API | Clean role-based route protection (`ProtectedRoute`) and centralized auth/data synchronization without Redux boilerplate. |
| **Forms & Validation** | React Hook Form + Zod + Custom Schema Validator | Declarative validation on auth/settings forms plus dynamic schema validation for organizer-defined registration fields on both client and server. |
| **Charts & QR** | Recharts + `qrcode` | Responsive SVG charts for organization/admin analytics and instant scannable QR code generation embedded into downloadable SVG ticket passes. |
| **Backend API** | Node.js + Express | Lightweight REST API with role-based JWT middleware (`authenticate`, `requireRole`) and clean separation of routes, controllers, and models. |
| **Database** | MongoDB + Mongoose | Flexible document schemas (`Mixed` arrays) let each event store custom landing page section configs, dynamic form fields, and embedded ticket tiers without complex joins. |
| **Auth & Email** | `bcryptjs` + `jsonwebtoken` + `nodemailer` | Industry-standard password hashing, stateless JWT tenant isolation (`orgId`), and SMTP confirmation email delivery with console preview fallback. |
| **Testing** | Vitest + React Testing Library (`frontend`) & `node:test` (`backend`) | Fast, isolated unit/component verification for builders, drag-and-drop, QR passes, JWT RBAC, and seat booking logic. |

---

## Folder Structure

```text
Event_management/
├── backend/
│   ├── src/
│   │   ├── config/db.js          # Mongoose MongoDB connection
│   │   ├── controllers/          # Auth, Event, Organization, Public, Admin handlers
│   │   ├── middleware/           # JWT auth, role guard, global error handler
│   │   ├── models/               # Organization, Admin, Event, Registration, Activity, Report, PlatformSetting
│   │   ├── routes/               # Express route definitions (/api/auth, /api/events, /api/public, etc.)
│   │   ├── utils/mailer.js       # Confirmation email sender (SMTP + local preview fallback)
│   │   ├── app.js                # Express app configuration
│   │   ├── seed.js               # Seeds reviewer test organization & admin credentials
│   │   └── server.js             # Entry point
│   ├── tests/                    # Backend Node test suite
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/           # Common UI, Landing Builder, Form Builder, Ticket Manager, Registration Form
    │   ├── context/              # AuthContext, AppDataContext, ThemeContext
    │   ├── data/eventTemplates.js # Starter landing page templates & default form/ticket builders
    │   ├── layouts/              # PublicLayout, AuthLayout, DashboardLayout, AdminLayout
    │   ├── pages/                # Auth, Organization, Events, Public, Admin views
    │   ├── routes/               # ProtectedRoute
    │   ├── services/             # Axios API client and domain services
    │   ├── tests/                # Vitest + Testing Library suite
    │   └── utils/                # Helpers, SVG cover generator, CSV export, QR ticket generator
    └── .env.example
```

---

## Database Schema / ER Diagram

```mermaid
erDiagram
    ORGANIZATION ||--o{ EVENT : "owns (orgId)"
    ORGANIZATION ||--o{ ACTIVITY : "logs (orgId)"
    EVENT ||--o{ REGISTRATION : "receives (eventId)"
    EVENT ||--o{ REPORT : "flagged in (eventId)"

    ORGANIZATION {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        string phone
        string logo
        string description
        enum status "active | inactive"
    }

    EVENT {
        ObjectId _id PK
        ObjectId orgId FK
        string slug UK
        string name
        string category
        string date
        enum mode "offline | online"
        string venue
        string meetingLink
        number maxRegistrations
        array galleryImages
        string promoVideoUrl
        enum status "draft | published | closed | completed | cancelled"
        boolean registrationClosed
        array tickets "id, name, quantity, registered, startDate, endDate"
        array landingSections "modular page blocks + design settings"
        array formFields "dynamic field definitions + validation rules"
    }

    REGISTRATION {
        ObjectId _id PK
        string registrationId UK
        ObjectId eventId FK
        string ticketId
        string ticketCategory
        string name
        string email
        string phone
        object responses "submitted field values + uploaded attachments"
        date registeredAt
    }

    ADMIN {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
    }

    REPORT {
        ObjectId _id PK
        ObjectId eventId FK
        string reason
        string details
        enum status "pending | resolved | taken_down"
    }
```

---

## Local Setup Steps

### Prerequisites
- Node.js 18+ (tested with Node 22)
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

### 1. Configure Environment Variables
Copy the example environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

See [backend/.env.example](backend/.env.example) and [frontend/.env.example](frontend/.env.example) for all supported variables (`PORT`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, optional `SMTP_*`, and `VITE_API_BASE_URL`).

### 2. Install Dependencies & Seed Test Accounts

```bash
# Backend
cd backend
npm install
npm run seed
npm run dev
```

```bash
# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

- Frontend runs at `http://localhost:5173`
- Backend API runs at `http://localhost:5000` (health check at `GET /api/health`)

### 3. Run Automated Tests & Production Build

```bash
# Backend tests
cd backend && npm test

# Frontend tests & build
cd frontend && npm test && npm run build
```

---

## Test Credentials

After running `cd backend && npm run seed` (or signing up at `/signup`):

- **Organization Account** (`/login`):
  - **Email**: `organizer@eventpulse.io`
  - **Password**: `Organizer@123`
- **Super Admin Account** (`/admin/login`):
  - **Email**: `admin@eventpulse.io`
  - **Password**: `Admin@123` (or the value set in `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `backend/.env`)

---

## Features Completed vs. Skipped

### Completed (Core + Bonus)
- **Organization Auth & Multi-Tenant Isolation**: Signup (name, email, phone, password, logo, description), login/logout, bcrypt password hashing, JWT role enforcement, and server-side `orgId` scoping on all organization event & participant endpoints.
- **Organization Dashboard**: KPI cards (total events, active events, upcoming, completed, total registrations), Recharts growth & status charts, upcoming & past event lists, recent registrations, activity feed, and quick Create Event action.
- **Event Creation & Media**: Full event metadata, banner/logo upload, plus **bonus** multi-image gallery and promotional video link.
- **Visual Landing Page Builder**: 3-panel builder with 9 modular sections (Hero, About, Highlights, Schedule, Speakers, Sponsors, Venue, FAQs, Contact), 4 starter templates (**bonus**), HTML5 **drag-and-drop** section reordering (**bonus**) + up/down buttons, live Desktop/Tablet/Mobile preview, and color/font/spacing/corner/button customization.
- **Dynamic Registration Form Builder**: 10 field types including **file-upload fields** (**bonus**), drag-and-drop field reordering (**bonus**), required/email/phone validation, **bonus** min/max length and number range rules, live preview, and automatic rendering on the public event page (`/event/:slug`) as well as `/event/:slug/register`.
- **Ticket Categories & Capacity**: Free ticket tiers (General, Student Pass, VIP, or custom), per-tier capacity, event-wide `maxRegistrations` limit, start/end date windows, live remaining seats, and automatic closure when capacity is reached or the end date passes.
- **Publishing, Registration & QR Passes**: Unique readable `/event/:slug` URLs, publish/unpublish/close/cancel/delete controls, database persistence of every submitted field, unique `EP-YYYY-XXXXXX` registration ID, confirmation page, confirmation email service (`nodemailer` with console preview fallback), and downloadable SVG pass with scannable **QR code** (**bonus**).
- **Event Management Dashboard**: Per-event stats & Recharts visualizations, participant search, ticket/date filters, QR & attachment inspection modal, and CSV export.
- **Super Admin Console (Bonus)**: Separate `/admin/login`, organization activation/deactivation, platform analytics charts, global registrations CSV export, and reported-event moderation/takedowns.
- **Responsive Light & Dark UI + Tests**: Tested layout structure across desktop, tablet, and mobile viewports, plus Vitest & Node automated tests.

### Known Issues & Assumptions
- **Email Delivery Without SMTP**: When `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS` are not set in `backend/.env`, `backend/src/utils/mailer.js` logs the confirmation email payload to the server console (`mode: 'preview'`) instead of failing attendee registration.
- **Media & Attachment Storage**: Uploaded event banners, logos, gallery images, and attendee file-upload attachments are stored as Base64 Data URLs in MongoDB (capped at 2MB per registration upload and 6MB JSON body limit) for easy zero-config local setup rather than requiring external S3 credentials.
- **Concurrent Seat Booking**: Seat availability is validated and incremented on registration submission (`publicController.js`). For high-traffic production launches, this can be upgraded to an atomic `findOneAndUpdate` conditional decrement or MongoDB transaction.
- **Bundle Size**: The Vite client bundle is ~1.19 MB minified due to Recharts and Lucide icon bundling; route-level `React.lazy` splitting can reduce initial load size further.
# Event-Management-Registration-Platform
