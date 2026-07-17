# Threat Model

## Project Overview

This project is a public-facing therapist website and booking application. It uses a React/Vite frontend, a Node/Express backend, and PostgreSQL via Drizzle ORM. Visitors can browse services and blog content, submit booking requests, and read legal/privacy documents. A single administrative interface manages bookings, services, blog posts, schedule settings, and legal documents through bearer-token protected API routes.

## Assets

- **Admin secret and administrative access** — the `ADMIN_TOKEN` protects the full management interface. Compromise grants access to all bookings, content management, and configuration changes.
- **Booking and contact data** — names, phone numbers, email addresses, appointment dates, optional messages, and consent choices are stored in the database and transmitted by email. This is personal data and must not leak to unauthorized parties.
- **Content and legal documents** — blog posts, privacy policy text, consent text, services, and therapist settings affect public trust and must not be modified by unauthorized users.
- **Infrastructure secrets** — database connection strings and SMTP credentials (`DATABASE_URL`, `MARINA_DB_URL`, `MAIL_PASSWORD`) allow access to core storage and outbound communications.
- **Service availability** — public users rely on booking lookup and submission. Abuse of public endpoints could disrupt scheduling or create notification spam.

## Trust Boundaries

- **Browser to backend API** — all `/api/*` requests originate from untrusted clients. Authentication, authorization, validation, and rate limiting must be enforced server-side.
- **Public user to admin boundary** — public content and booking flows are open to anyone, while service management, booking management, blog management, and legal document updates are admin-only.
- **Backend to PostgreSQL** — the server has direct read/write access to all business data. Query construction, record scoping, and update logic must remain safe against injection and privilege bypass.
- **Backend to SMTP provider** — the server sends booking notifications and confirmation emails with sensitive booking data. Message generation and operational logs must not expose unnecessary personal data.
- **Production vs dev-only boundary** — only production-reachable server code should drive findings. Dev tooling, Vite-only behavior, mockup sandboxes, and local-only assets are out of scope unless proven reachable in production.

## Scan Anchors

- Production server entry point: `server/index.ts`; route registration in `server/routes.ts`; static serving in `server/static.ts`.
- Highest-risk areas: `server/adminAuth.ts`, admin-protected routes in `server/routes.ts`, booking creation and availability logic, `server/mailer.ts`, and client admin token handling in `client/src/lib/queryClient.ts`.
- Public surfaces: services, settings, booking availability, booking creation, published blog content, reactions, and public documents.
- Admin surfaces: bookings list/update/delete, settings update, services CRUD, posts CRUD, document update, and unpublished post access.
- Usually ignore unless production reachability changes: Vite dev server code, local build scripts, `attached_assets/`, and compiled output under `dist/` as an artifact rather than source of truth.

## Threat Categories

### Spoofing

This application does not model end-user accounts; its main identity boundary is administrative access. All admin-capable API routes must require the server-side bearer token check in `server/adminAuth.ts`, and any alternate code path that exposes unpublished content or privileged actions must apply the same guarantee. The admin secret must be hard to guess, must never be exposed to clients except when intentionally entered into the admin UI, and login attempts must remain rate-limited.

### Tampering

Public users can submit booking requests and interact with reaction endpoints; admins can modify services, schedules, content, and legal documents. The server must validate and sanitize untrusted input before storage, must enforce booking business rules server-side, and must prevent client-controlled data from modifying records or content outside the intended schema. Public inputs must not be able to trigger unwanted writes beyond their intended scope.

### Information Disclosure

The application stores and emails personal booking data. Booking records and unpublished content must never be accessible without admin authorization. Logs, error responses, and outbound message generation must avoid exposing more personal data or secrets than operationally necessary. Public endpoints must return only the data required for their function.

### Denial of Service

Public endpoints such as booking availability, booking creation, and reactions are reachable by anyone on a public deployment. They must remain bounded by input validation, request-size limits, and rate limiting so attackers cannot cheaply exhaust server resources, spam notifications, or create disproportionate database load. Admin login must remain protected against brute-force attempts.

### Elevation of Privilege

Because a single admin token gates all privileged behavior, any bypass in token verification or any public route that leaks draft content, booking data, or admin-only update capability would effectively become full privilege escalation. All privileged routes and privileged response modes must enforce authorization server-side, and database operations must use safe ORM/query patterns rather than user-influenced raw SQL or other unsafe sinks.
