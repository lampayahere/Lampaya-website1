# Security Summary

This report summarizes the targeted refinements and security audit completed for the LAMPAYA website, backend API (`server.ts` and `server/emailNotifier.ts`), Firestore rules (`firestore.rules`), reference Storage rules (`storage.rules`), and customer/admin client flows.

## Areas Reviewed
- **Authentication & Admin Authorization**: `firestore.rules`, `src/firebase.ts`, `src/components/admin/AdminDashboardModal.tsx`, `server.ts`, `server/emailNotifier.ts`, `.env.example`, `security_spec.md`
- **Customer Registration & Accounts**: `src/components/pages/RegisterPage.tsx`, `src/services/customerService.ts`, `src/components/pages/LoginPage.tsx`
- **Data Access & Logo Handling**: `firestore.rules`, `storage.rules`, `src/services/orderService.ts`, `src/services/bookingService.ts`
- **HTTP & API Protections**: `server.ts`, `server/emailNotifier.ts`
- **Homepage 3D Stage & India Map Accuracy**: `src/components/3d/HeroScene3D.tsx`, `src/data/lampayaData.ts`, `src/components/sections/PhysicalPresenceMap.tsx`

## Findings & Status

| Finding | Risk | Status | Action Taken |
| --- | --- | --- | --- |
| Previous admin email (`aloksocialmedialogin@gmail.com`) hardcoded in rules, server, client, and docs | High | Fixed | Migrated all references to `lampaya.admin@gmail.com` across `firestore.rules`, `src/firebase.ts`, `server.ts`, `server/emailNotifier.ts`, `.env.example`, and `security_spec.md`. Added support for a verified `admin: true` custom claim so future role management does not rely solely on email matching. |
| Unauthorized admin sign-in screen displayed the exact admin email address | Low | Fixed | Replaced the email literal in `AdminDashboardModal.tsx` with a generic permission message so unauthorized accounts cannot discover the administrator address. |
| Customer registration allowed short 6-character passwords without complexity checks | Medium | Fixed | Raised the client-side minimum in `RegisterPage.tsx` and `customerService.ts` to 8 characters requiring both a letter and a number, and aligned the weak-password error message. |
| Customer registration did not request email verification | Low | Fixed | Added a non-blocking `sendEmailVerification` call after account creation in `customerService.ts` so verification links are sent automatically once Firebase email delivery is active. |
| Reference Cloud Storage rules file was absent | Low | Needs Follow-Up | Added default-deny `storage.rules` allowing only owner-scoped raster image uploads (`image/png`, `image/jpeg`, `image/webp`, max 2 MB) and admin reads. Current bottle logos remain safely stored in Firestore `/orderLogos/{orderId}` (validated raster data URLs up to 450 KB); deploy `storage.rules` via Firebase Console/CLI if migrating to Storage. |
| Server-side Firebase App Check key is not yet configured | Medium | Needs Follow-Up | `firebase-applet-config.json` has an empty `recaptchaSiteKey`. App Check enforcement was intentionally not enabled blindly to avoid locking out legitimate visitors. Register a reCAPTCHA Enterprise/v3 site key in Firebase Console, monitor metrics first, and then enable enforcement. |
| Old admin Auth account & MFA migration | High | Needs Follow-Up | Firebase Auth user accounts, password policies, MFA enrollment, and `/admins/{uid}` documents cannot be modified from the app runtime. Complete migration in Firebase Console (ensure `lampaya.admin@gmail.com` is created and verified, enable MFA, and disable or remove any obsolete admin account). |
| Public contact email check | Info | Verified | Preserved `lampayaofficial@gmail.com` unchanged as the public contact and sender address. |

## Existing Safeguards Verified
- **Default-deny Firestore rules**: Unmatched paths deny all reads and writes.
- **Role & PII isolation**: `/customers/{uid}` blocks shadows like `role` or `password`, enforces `email == request.auth.token.email`, restricts reads/updates to the owning user, and allows listing only for verified admins.
- **Order & math integrity**: Bottle order creation requires a signed-in user (`customerUid == request.auth.uid`), verifies packet-to-bottle arithmetic on the server rules, enforces initial status `'Order Received'`, requires server timestamps, and atomically creates companion `orderTrackers` and optional `orderLogos` docs.
- **Server token verification**: `POST /api/notifications/order-status` verifies Firebase ID tokens using RS256 against Google public X.509 certificates and enforces either `admin === true` or verified `lampaya.admin@gmail.com`.
- **Safe email rendering & headers**: `server/emailNotifier.ts` escapes all HTML values, strips `\r\n\0` from mail headers, and validates recipient addresses.
- **HTTP security headers & rate limiting**: `server.ts` sets `X-Content-Type-Options`, `Referrer-Policy`, `Cross-Origin-Opener-Policy`, `Permissions-Policy`, `Content-Security-Policy`, production HSTS, JSON size limits (`64kb`), malformed JSON handling, and bounded in-memory rate limiters on `/api/reverse-geocode` and `/api/notifications/*`.
- **Dependency health**: `bun audit` reported 0 vulnerabilities across 454 packages.

## PoC Verification

Each check below traces a concrete adversarial input directly against the updated code paths:

1. **Old admin email attempts to read `/customers` or `/bottleOrders`**
   - *Input*: Authenticated Firebase token with `email: "aloksocialmedialogin@gmail.com"`, `email_verified: true`, no `admin` claim, no `/admins/{uid}` document.
   - *Execution trace*: `firestore.rules` `isAdmin()` (lines 34–39) checks `request.auth.token.admin == true` (false), `request.auth.token.email == 'lampaya.admin@gmail.com'` (false), and `exists(/databases/.../admins/{uid})` (false). Access is denied.
   - *Server trace*: `POST /api/notifications/order-status` runs `verifyFirebaseAdminToken` in `server.ts` (lines 234–240). Both `hasAdminClaim` and `isVerifiedAdminEmail` evaluate to false, returning `403 Admin authorization required.`.
2. **Unauthenticated caller invokes admin notification endpoint**
   - *Input*: `POST /api/notifications/order-status` with no `Authorization: Bearer ...` header.
   - *Execution trace*: `server.ts` `verifyFirebaseAdminToken` (lines 179–184) immediately returns `401 Authentication required.`. Verified via live HTTP check during turn verification.
3. **Unverified admin email spoof**
   - *Input*: Token with `email: "lampaya.admin@gmail.com"` and `email_verified: false`.
   - *Execution trace*: Rejected by both `firestore.rules` line 37 (`email_verified == true` required) and `server.ts` line 236 (`payload.email_verified === true` required).
4. **Customer registration with weak password**
   - *Input*: Submitting `RegisterPage.tsx` with password `"123456"`.
   - *Execution trace*: `validate()` (lines 64–70) blocks submission before calling Firebase Auth, displaying: `"Password must be at least 8 characters and include both a letter and a number."`.
5. **Admin email enumeration via Access Restricted modal**
   - *Input*: Signed-in non-admin customer opens the Admin Dashboard modal.
   - *Execution trace*: `AdminDashboardModal.tsx` (lines 394–404) renders a generic message naming only the viewer's own signed-in email without revealing `lampaya.admin@gmail.com`.
6. **Out-of-range geocode coordinates**
   - *Input*: `GET /api/reverse-geocode?lat=999&lng=0`.
   - *Execution trace*: `server.ts` (lines 314–317) rejects the request with `400 Invalid latitude or longitude coordinates.` before issuing any outbound request. Verified via live HTTP check.
