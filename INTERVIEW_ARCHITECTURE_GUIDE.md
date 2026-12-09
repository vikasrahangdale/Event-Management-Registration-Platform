# EventPulse — Architecture, File-by-File Guide & Interview Prep

This document explains how **EventPulse** works end to end, what every file in `backend/` and `frontend/` does, why each technology was chosen, and how to walk an interviewer through the codebase confidently.

---

## 1. How to Explain This Project in an Interview

### 30-Second Elevator Pitch
> "I built **EventPulse**, a multi-tenant Event Management and Registration SaaS platform using **React, Vite, Tailwind CSS, Node.js, Express, and MongoDB**.
> It serves three roles: **Organizations** get a dashboard with a visual drag-and-drop landing page builder, dynamic registration form builder, free ticket capacity controls, analytics charts, and CSV exports; **Public Visitors** can open any `/event/:slug` page without logging in, register through the dynamic form, and receive an email confirmation plus a downloadable QR pass; and a **Super Admin** has a separate console to activate/deactivate organizations, monitor platform analytics, and take down reported events."

### 2-Minute Guided Walkthrough Script (If Sharing Screen)
1. **Start at the Public Directory (`/`)**: "Visitors can search and filter published events without creating an account."
2. **Organization Onboarding (`/signup` → `/dashboard`)**: "Organizations sign up with hashed credentials and receive a scoped JWT. On the server, every query filters by `req.user.orgId`, so one organization can never access another organization's events or attendees."
3. **Event Creation & Visual Builders (`/dashboard/events/create`)**: "I structured creation as a state-preserving workflow: enter event details and media first, then pick a starter template or drag-and-drop 9 modular sections in the 3-panel Landing Page Builder, customize registration fields (including file uploads and min/max rules), and configure free ticket categories with capacity limits and start/end dates."
4. **Live Public Event & QR Registration (`/event/:slug` → `/registration/success/:id`)**: "The exact same `LandingSectionRenderer` and `RegistrationFormPanel` components power both the builder preview and the live public page. Submitting a registration runs client and server validation, checks ticket dates and capacities, increments `ticket.registered`, logs organizer activity, dispatches a confirmation email via `nodemailer`, and generates a unique `EP-YYYY-XXXXXX` ID with an embedded QR pass."
5. **Super Admin Governance (`/admin/login` → `/admin/dashboard`)**: "Completely separate admin routes protected by `requireRole('admin')` allow activating/deactivating organizations, inspecting global registrations, and taking down flagged events."

---

## 2. System Architecture Diagram

```mermaid
flowchart LR
    Browser["React 19 + Vite SPA\n(Public / Org / Admin Routes)"]
    Ctx["Context State\n(ThemeContext, AuthContext, AppDataContext)"]
    Axios["Axios Client (api.js)\nAttaches Bearer JWT"]
    API["Express App (app.js)"]
    MW["Middleware\n(authenticate, requireRole, errorHandler)"]
    Ctrl["Controllers\n(auth, organization, event, public, admin)"]
    DB[("MongoDB via Mongoose\n7 Collections")]
    Mail["Mailer (mailer.js)\nSMTP / Console Preview"]

    Browser --> Ctx --> Axios --> API
    API --> MW --> Ctrl
    Ctrl --> DB
    Ctrl --> Mail
```

### Multi-Experience Routing Architecture
1. **Public Routes (`PublicLayout`)**: `/`, `/event/:slug`, `/event/:slug/register`, `/registration/success/:registrationId`
2. **Auth Routes (`AuthLayout`)**: `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/admin/login`
3. **Organization Routes (`ProtectedRoute allowedRole="organization"` → `DashboardLayout`)**: `/dashboard`, `/dashboard/events`, `/dashboard/events/create`, `/dashboard/events/:id`, `/dashboard/events/:id/edit`, `/dashboard/events/:id/landing-page`, `/dashboard/events/:id/registration-form`, `/dashboard/events/:id/tickets`, `/dashboard/events/:id/participants`, `/dashboard/analytics`, `/dashboard/profile`, `/dashboard/settings`
4. **Super Admin Routes (`ProtectedRoute allowedRole="admin"` → `AdminLayout`)**: `/admin/dashboard`, `/admin/organizations`, `/admin/events`, `/admin/registrations`, `/admin/analytics`, `/admin/reported-events`, `/admin/settings`

---

## 3. Why I Chose This Tech Stack (Interview Talking Points)

| Technology | Why I Chose It | Alternative & Trade-Off Answer |
|---|---|---|
| **React 19 + Vite** | Fast HMR during development, component composition for complex 3-panel visual builders, and clean ES module bundling. | *Vs. Next.js*: EventPulse is an authenticated SaaS dashboard + dynamic client-driven builder where SSR isn't critical; React + Vite keeps frontend and Express API cleanly decoupled. |
| **Tailwind CSS v4** | Rapid consistent spacing/responsive breakpoints (`sm`, `md`, `lg`, `xl`), CSS custom properties (`--bg-primary`, `--bg-surface`) for instant light/dark theme switching. | *Vs. MUI/Chakra*: Custom Tailwind + thin `@layer components` utility classes avoid heavy UI framework bundle bloat and give complete control over the warm `#FFF3C8` / `#E5CB90` / `#34A99D` / `#458393` design system. |
| **Context API (`AuthContext`, `AppDataContext`, `ThemeContext`)** | Zero extra boilerplate for 3 focused state slices (theme, session/auth, and role-scoped dashboard data). | *Vs. Redux*: App state is cleanly partitioned by role and fetched per workspace; Context + custom hooks stay readable and easy to debug. |
| **React Hook Form + Zod** | Uncontrolled inputs minimize re-renders on multi-field auth/profile forms while Zod enforces declarative schema rules. | Dynamic attendee registration forms also share validation logic cleanly on both client (`RegistrationFormPanel.jsx`) and server (`validateRegistrationResponses` in `publicController.js`). |
| **Axios (`api.js`)** | Centralized `baseURL`, request interceptor to inject `Authorization: Bearer <token>`, and response interceptor to normalize error messages once. | *Vs. raw `fetch`*: Eliminates repeating header injection and JSON error parsing in all 5 service modules. |
| **Recharts** | Composable SVG React charts (`AreaChart`, `BarChart`, `LineChart`, `PieChart`) with `ResponsiveContainer` for mobile/desktop resizing. | Declarative JSX syntax fits naturally with React state and theme colors. |
| **`qrcode`** | Generates both PNG Data URLs (for immediate UI display) and pure vector SVG paths (embedded into downloadable `.svg` passes). | Keeps ticket passes crisp at any zoom level and scannable with any phone camera. |
| **Node.js + Express** | Lightweight REST API sharing JavaScript/ESM across frontend and backend, fast JSON payload handling, and clear middleware chaining (`authenticate` → `requireRole`). | Clean separation of `routes/` → `controllers/` → `models/` makes endpoints easy to trace and test. |
| **MongoDB + Mongoose** | Events have variable-length `landingSections` (with nested `settings` and `content`), variable `formFields` (with custom rules/options), and `responses` objects per attendee. MongoDB stores each event's entire configuration cleanly in one document without rigid join tables. | *Vs. PostgreSQL*: PostgreSQL `JSONB` could also work, but Mongoose gives natural JSON mapping (`toJSON` transforms `_id` → `id`) and rapid iteration for builder schemas. |
| **`bcryptjs` + `jsonwebtoken`** | Industry-standard salted password hashing (`saltRounds = 10`) and stateless signed JWTs carrying `{ id, orgId, role, email }`. | `passwordHash` uses `select: false` in Mongoose so hashes are never accidentally serialized in API responses. |
| **`nodemailer`** | Standard Node SMTP email transport with zero-config local preview fallback when `SMTP_*` variables are omitted. | Prevents local setups without SMTP credentials from failing registration flows. |
| **Vitest + React Testing Library & `node:test`** | Fast jsdom component/unit tests on the frontend and zero-dependency native Node tests on the backend. | Verifies core invariants (QR output, drag-and-drop, file fields, JWT RBAC, expired/sold-out ticket blocks) in <1 second. |

---

## 4. Core End-to-End Flows

### Flow A: Authentication & Multi-Tenant Isolation
1. Organization submits `/signup` → `POST /api/auth/signup` checks `PlatformSetting.allowPublicSignups`, hashes password with `bcryptjs`, saves `Organization`, and signs a JWT containing `orgId` and `role: 'organization'`.
2. On every protected `/api/events/*` or `/api/organization/*` request:
   - `api.js` injects `Bearer <token>`.
   - `authenticate` verifies JWT signature and attaches `req.user`.
   - `requireRole('organization')` blocks admin or unauthenticated requests (`403` / `401`).
   - Controllers filter strictly by `{ orgId: req.user.orgId }` (so even if an attacker passes another org's event ID, `Event.findOne({ _id, orgId: req.user.orgId })` returns `404`).

### Flow B: Landing Page Builder → Live Public Website
1. In `LandingBuilderWorkspace.jsx`, organizers start from `LANDING_TEMPLATES` (`eventTemplates.js`), add/remove/duplicate/hide sections, drag-and-drop reorder in `SectionOutlinePanel.jsx`, edit text in `SectionContentModal.jsx`, and style colors/fonts/spacing/alignment in `SectionInspectorPanel.jsx`.
2. Saving sends `PATCH /api/events/:id` with `{ landingSections }`.
3. When any visitor opens `/event/:slug`, `PublicEventPage.jsx` loads the event via `GET /api/public/events/:slug` and renders the exact same `LandingSectionRenderer.jsx` + `sectionViews.jsx` components with `editable={false}`.

### Flow C: Dynamic Form + Tickets + Registration + QR Pass + Email
1. Organizer defines custom fields (`text`, `textarea`, `email`, `phone`, `number`, `dropdown`, `radio`, `checkbox`, `date`, `file`) and validation rules in `FormBuilderWorkspace.jsx`, plus ticket tiers and optional `maxRegistrations` in `TicketManagerWorkspace.jsx`.
2. Public visitors fill `RegistrationFormPanel.jsx` directly on `/event/:slug` (or `/event/:slug/register`).
3. Client validates required fields, email, phone, min/max length, number ranges, and file attachments (<= 2MB).
4. `POST /api/public/events/:id/register` runs in `publicController.js`:
   - Verifies event is `published` and not closed.
   - Verifies ticket tier exists, `startDate`/`endDate` window is active, event-wide `maxRegistrations` is not reached, and `ticket.registered < ticket.quantity`.
   - Re-validates all `responses` on the server via `validateRegistrationResponses`.
   - Increments `ticket.registered`, creates `Registration` with `EP-YYYY-XXXXXX`, logs an `Activity` entry, and triggers `sendRegistrationConfirmationEmail` (`mailer.js`).
5. Visitor is redirected to `/registration/success/:registrationId` (`RegistrationSuccessPage.jsx`), which renders a scannable QR code (`qrTicket.js`) and lets them download an SVG ticket pass with the embedded vector QR code.

---

## 5. Complete File-by-File Explanation

### Backend (`backend/`)

| File | Role / What to Say in an Interview |
|---|---|
| `backend/src/server.js` | Application entry point: loads `.env` via `dotenv/config`, connects to MongoDB with `connectDb()`, and starts listening on `PORT`. |
| `backend/src/app.js` | Configures Express (`cors` restricted to `CLIENT_ORIGIN`, `express.json({ limit: '6mb' })` to support base64 media uploads), exposes `/api/health`, mounts the 5 route modules, and attaches `notFound` and `errorHandler`. |
| `backend/src/config/db.js` | Connects Mongoose cleanly to `process.env.MONGODB_URI`. |
| `backend/src/seed.js` | CLI script (`npm run seed`) that creates a test organization (`organizer@eventpulse.io`) and Super Admin (`admin@eventpulse.io`) for instant testing. |
| `backend/src/middleware/auth.js` | Exports `signToken`, `authenticate` (verifies JWT `Bearer` header), and `requireRole(role)` for RBAC enforcement. |
| `backend/src/middleware/errorHandler.js` | Central Express error handler normalizing Mongoose `CastError` (`400`), duplicate key `11000` (`409`), and unexpected `500` errors cleanly. |
| `backend/src/models/Organization.js` | Stores organization profile, `email` (unique), `passwordHash` (`select: false`), `status` (`active`/`inactive`), and notification preferences; transforms `_id` to `id` in JSON. |
| `backend/src/models/Admin.js` | Stores separate Super Admin accounts (`email`, `passwordHash` hidden by default). |
| `backend/src/models/Event.js` | Core schema: `orgId` ref, unique `slug`, schedule/location details, `banner`/`logo`/`galleryImages`/`promoVideoUrl`, `maxRegistrations`, `status`, embedded `tickets[]`, `landingSections[]` (`Mixed`), and `formFields[]` (`Mixed`). |
| `backend/src/models/Registration.js` | Stores each attendee submission (`registrationId` unique index, `eventId` ref, `ticketId`, `ticketCategory`, `name`, `email`, `phone`, `responses` object, `registeredAt`). |
| `backend/src/models/Activity.js` | Stores organization-scoped audit feed items (`create`, `update`, `delete`, `registration`) shown on the Organization Overview dashboard. |
| `backend/src/models/Report.js` | Stores visitor moderation reports (`eventId`, `reason`, `details`, `status`: `pending` / `resolved` / `taken_down`). |
| `backend/src/models/PlatformSetting.js` | Singleton document storing global Super Admin settings (`allowPublicSignups`, `maxTicketsPerEvent`, `maintenanceMode`, etc.). |
| `backend/src/routes/authRoutes.js` | Public auth endpoints: `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/admin/login`. |
| `backend/src/routes/organizationRoutes.js` | Org-only routes (`authenticate` + `requireRole('organization')`): `GET /dashboard`, `PATCH /profile`. |
| `backend/src/routes/eventRoutes.js` | Org-only event CRUD & participant list routes scoped to `req.user.orgId`. |
| `backend/src/routes/publicRoutes.js` | Unauthenticated visitor routes: list published events, get by slug, register participant, get confirmation, report event. |
| `backend/src/routes/adminRoutes.js` | Admin-only routes (`authenticate` + `requireRole('admin')`): platform overview, org status toggle, event takedown, report updates, platform settings, data reset. |
| `backend/src/controllers/authController.js` | Zod validation, bcrypt password verification/hashing, inactive org checks, and auto-bootstrapping admin login against `.env` credentials. |
| `backend/src/controllers/organizationController.js` | Aggregates the org profile, org events, registrations across those events, and latest 25 activity entries in one dashboard payload; handles safe profile updates. |
| `backend/src/controllers/eventController.js` | Handles event CRUD, automatic unique slug generation, activity logging, cascade-deleting registrations when an event is deleted, and listing participants. |
| `backend/src/controllers/publicController.js` | Serves published events, validates dynamic responses (`validateRegistrationResponses`), enforces ticket dates/quantities/`maxRegistrations`, books seats, triggers email, and records reports. |
| `backend/src/controllers/adminController.js` | Fetches global orgs/events/registrations/reports/settings, toggles organization access, takes down events (`cancelled` + `registrationClosed: true`), and updates moderation reports. |
| `backend/src/utils/dateFormat.js` | Lightweight date/time formatters used in confirmation email text. |
| `backend/src/utils/mailer.js` | Sends confirmation emails via `nodemailer` when `SMTP_*` env vars exist, or logs a structured preview in local environments without SMTP. |
| `backend/tests/authAndRegistration.test.js` | `node:test` suite covering JWT auth/RBAC, server validation rules, sold-out/expired/capped ticket rejection, and seat booking. |

---

### Frontend (`frontend/src/`)

#### **Entry, Routing & State**
| File | Role |
|---|---|
| `frontend/src/main.jsx` | Mounts React app inside `<StrictMode>` and loads `index.css`. |
| `frontend/src/App.jsx` | Sets up `ThemeProvider`, `AuthProvider`, `AppDataProvider`, `BrowserRouter`, themed `Toaster`, and all Public, Auth, Organization, and Admin routes. |
| `frontend/src/index.css` | Tailwind v4 config, custom CSS theme variables (`#FDF8E8` / `#FFF3C8` / `#E5CB90` / `#34A99D` / `#458393` in light mode; `#122328` / `#183037` / `#2F5965` in dark mode), and `@layer components` button/card styles. |
| `frontend/src/routes/ProtectedRoute.jsx` | Redirects unauthenticated users to `/login` or `/admin/login` and enforces `allowedRole`. |
| `frontend/src/context/ThemeContext.jsx` | Persists light/dark mode (`eventpulse_theme_v2`) and toggles `.dark` on `<html>`. |
| `frontend/src/context/AuthContext.jsx` | Stores active session (`role`, `token`, `user`), login/signup/admin actions, and `logout`. |
| `frontend/src/context/AppDataContext.jsx` | Loads data matching the current role (`organization`, `admin`, or public) and exposes mutation helpers (`createEvent`, `updateEvent`, `deleteEvent`, `registerParticipant`, admin actions). |

#### **Services & Hooks**
| File | Role |
|---|---|
| `frontend/src/services/api.js` | Configured Axios instance (`VITE_API_BASE_URL` or `/api`), JWT `Bearer` request interceptor, and error normalization. |
| `frontend/src/services/authService.js` | Auth API calls + `localStorage` session persistence (`eventpulse_session`). |
| `frontend/src/services/organizationService.js` | `getDashboard()`, `updateProfile()`, `changePassword()`. |
| `frontend/src/services/eventService.js` | Public & org event endpoints (`listPublicEvents`, `getPublicEventBySlug`, `createEvent`, `updateEvent`, `deleteEvent`, `registerParticipant`, `getRegistrationConfirmation`, `reportEvent`). |
| `frontend/src/services/adminService.js` | Admin overview, org status toggle, event takedown, report moderation, platform settings. |
| `frontend/src/hooks/usePublicEvent.js` | Resolves an event by `slug` from context cache or fetches from `/api/public/events/:slug`. |
| `frontend/src/hooks/useDebounce.js` | Debounces search inputs cleanly. |

#### **Layouts & Reusable Common Components**
| File | Role |
|---|---|
| `frontend/src/layouts/PublicLayout.jsx` | Sticky public navbar, mobile drawer, `<Outlet />`, and footer. |
| `frontend/src/layouts/AuthLayout.jsx` | Split editorial brand/form layout for login, signup, and password recovery screens. |
| `frontend/src/layouts/DashboardLayout.jsx` | Fixed sidebar + scrollable main workspace for Organization routes. |
| `frontend/src/layouts/AdminLayout.jsx` | Fixed sidebar + scrollable console for Super Admin routes (with pending report count badge). |
| `frontend/src/components/common/*` | 15 reusable UI primitives: `Sidebar.jsx`, `Header.jsx`, `StatCard.jsx`, `DataTable.jsx`, `SearchBar.jsx`, `FilterDropdown.jsx`, `StatusBadge.jsx`, `Modal.jsx`, `ConfirmationDialog.jsx`, `FormInput.jsx`, `FileUpload.jsx`, `Pagination.jsx`, `LoadingState.jsx`, `EmptyState.jsx`, `ThemeToggle.jsx`. |

#### **Feature Workspaces & Builders**
| File | Role |
|---|---|
| `frontend/src/components/events/EventCard.jsx` | Responsive event card supporting both Public directory mode and Organizer action mode, with live registration progress bar. |
| `frontend/src/components/events/TicketManagerWorkspace.jsx` | Ticket CRUD modal, free pass cards, capacity progress bar, and optional event-wide `maxRegistrations` limit. |
| `frontend/src/components/events/RegistrationFormPanel.jsx` | Shared dynamic registration form renderer + `getTicketAvailability` checker (capacity, `startDate`/`endDate`, `maxRegistrations`) + full field/file/phone/length/range validation; embedded on both `/event/:slug` and `/event/:slug/register`. |
| `frontend/src/components/form-builder/FormBuilderWorkspace.jsx` | Interactive form builder with 10 field types (including `file` upload), drag-and-drop palette + list reordering, custom validation rule inputs (`minLength`/`maxLength`/`min`/`max`), and live preview. |
| `frontend/src/components/landing-builder/LandingBuilderWorkspace.jsx` | 3-panel visual studio: Starter Templates modal, Page Theme presets, Desktop/Tablet/Mobile preview toggle, Full Preview mode, Add Section modal, and Section Content modal. |
| `frontend/src/components/landing-builder/SectionOutlinePanel.jsx` | Left panel with HTML5 drag-and-drop reordering, up/down buttons, duplicate, show/hide toggle, and delete. |
| `frontend/src/components/landing-builder/SectionInspectorPanel.jsx` | Right panel for section color presets/pickers, Hero/Grid layouts, fonts, weights, text sizes, spacing, card radius, button styles, and image uploads. |
| `frontend/src/components/landing-builder/SectionContentModal.jsx` | Dedicated modal editor for section headings, paragraphs, highlights, schedule slots, speakers, sponsors, venue notes, FAQs, and contact fields. |
| `frontend/src/components/landing-builder/LandingSectionRenderer.jsx` | Renders any section with dynamic appearance settings and optional hover edit controls (shared between Builder and Live Public Page). |
| `frontend/src/components/landing-builder/sectionViews.jsx` | Individual responsive view components for all 9 section types (`Hero`, `About`, `Highlights`, `Schedule`, `Speakers`, `Sponsors`, `Venue`, `Faqs`, `Contact`) with adaptive light/dark card contrast. |

#### **Data, Utilities & Pages**
| File | Role |
|---|---|
| `frontend/src/data/eventTemplates.js` | Event categories, 9-section library metadata, 4 `LANDING_TEMPLATES`, default form fields, and default free ticket tiers. |
| `frontend/src/utils/helpers.js` | Date/time formatting, slug generation, `readFileAsDataURL`, `getTicketTotals`, and `buildMonthlyTrend` chart aggregation. |
| `frontend/src/utils/defaultCovers.js` | Generates clean fallback SVG event banners, org logos, and speaker avatars matching the brand palette. |
| `frontend/src/utils/csvExport.js` | Escapes values and triggers browser CSV download for participant and registration exports. |
| `frontend/src/utils/qrTicket.js` | Generates scannable QR PNG Data URLs (`generateQrDataUrl`), vector QR SVG parts (`generateQrSvgParts`), and downloadable SVG passes (`buildTicketPassSvg`). |
| `frontend/src/pages/auth/*` | `OrganizationSignupPage.jsx`, `OrganizationLoginPage.jsx`, `ForgotPasswordPage.jsx`, `ResetPasswordPage.jsx`, `AdminLoginPage.jsx`. |
| `frontend/src/pages/public/*` | `PublicHomePage.jsx` (directory), `PublicEventPage.jsx` (dynamic site + gallery/video + inline registration), `EventRegistrationPage.jsx`, `RegistrationSuccessPage.jsx` (QR pass + download). |
| `frontend/src/pages/organization/*` | `OrgOverviewPage.jsx` (KPIs, charts, upcoming/past events, activity), `EventsListPage.jsx` (grid/table, search/filter/sort/pagination), `OrgAnalyticsPage.jsx`, `OrgProfilePage.jsx`, `OrgSettingsPage.jsx`. |
| `frontend/src/pages/events/*` | `EventWizardPage.jsx` (multi-tab creation/edit flow preserving state), `EventDetailDashboardPage.jsx` (per-event charts, participant search/filter/CSV, QR & attachment viewer, quick publish/close/cancel/delete), `LandingPageBuilderPage.jsx`, `RegistrationFormBuilderPage.jsx`, `TicketManagementPage.jsx`. |
| `frontend/src/pages/admin/*` | `AdminOverviewPage.jsx`, `AdminOrganizationsPage.jsx`, `AdminEventsPage.jsx`, `AdminRegistrationsPage.jsx`, `AdminAnalyticsPage.jsx`, `AdminReportedEventsPage.jsx`, `AdminSettingsPage.jsx`. |
| `frontend/src/tests/*` | `setup.js`, `templatesAndQr.test.js`, `builders.test.jsx` (Vitest + Testing Library tests). |

---

## 6. Top Interview Questions & Strong Answers

1. **How do you prevent one organization from seeing or editing another organization's events?**
   - *Answer*: Not just in React UI—every organization endpoint uses `authenticate` + `requireRole('organization')`, and controllers scope every query by `orgId: req.user.orgId` (taken from the verified JWT payload, never trusted from `req.body`). `updateEvent` even strips `orgId` from `req.body` before `$set`.

2. **Why store `landingSections` and `formFields` as arrays inside `Event` instead of separate SQL/Mongo collections?**
   - *Answer*: Every event loads all of its page blocks, styling, form fields, and ticket tiers together when rendering `/event/:slug`. Keeping them embedded in the `Event` document avoids multi-collection joins, preserves section/field ordering natively, and lets organizers drag-and-drop reorder with a single `PATCH /api/events/:id`. Registrations *are* in their own `Registration` collection because they grow unboundedly per event and need independent querying/indexing.

3. **How do you make sure the Landing Page Builder preview matches the published `/event/:slug` page?**
   - *Answer*: Both `LandingBuilderWorkspace.jsx` and `PublicEventPage.jsx` render through the exact same `LandingSectionRenderer.jsx` and `sectionViews.jsx` components. The builder just passes `editable={true}` and `previewMode` (`desktop` / `tablet` / `mobile`).

4. **How do you handle validation on dynamic organizer-built forms?**
   - *Answer*: On the client, `RegistrationFormPanel.jsx` validates dynamically against each field's `type`, `required`, `minLength`/`maxLength`, `min`/`max`, email/phone regex, and 2MB file size cap. On the server, `validateRegistrationResponses` in `publicController.js` re-runs those same checks before saving so bypassed client requests are still rejected with `400`.

5. **How do you handle ticket overselling or expired registration windows?**
   - *Answer*: Both UI (`getTicketAvailability`) and backend (`registerForEvent`) check `published` status, `!registrationClosed`, `ticket.startDate`/`endDate`, per-tier `registered < quantity`, and event-wide `maxRegistrations`. *Scaling improvement I would add next*: replace the `ticket.registered += 1; await event.save()` read-modify-write with an atomic MongoDB `findOneAndUpdate` filter (`{ _id, 'tickets.id': ticketId, $expr: { $lt: [...] } }`) or multi-document transaction to eliminate race conditions under heavy concurrency.

6. **What happens in local dev if SMTP credentials aren't configured for confirmation emails?**
   - *Answer*: `backend/src/utils/mailer.js` checks for `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS`. If present, it sends real emails via `nodemailer`; if omitted, it logs a formatted confirmation preview to the console (`mode: 'preview'`) and still completes the registration smoothly.

7. **Can you describe a real UI/CSS bug you debugged in this project?**
   - *Answer*: On mobile screens (`320px–375px`), header buttons with `hidden sm:inline-flex btn` were still visible and overlapped the hamburger menu. Because `.btn { display: inline-flex }` in `index.css` was unlayered, it overrode Tailwind v4's `@layer utilities` `.hidden` rule. Moving `.btn` and `.surface-*` rules inside `@layer components` restored normal cascade priority and fixed mobile responsiveness immediately.
