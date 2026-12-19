# Security Summary

This pass updated the LAMPAYA administrator identity to `lampaya.admin@gmail.com` and hardened the existing Firebase Firestore security rules, Express API server, and email notification module without altering the existing database structure or breaking any live customer or admin flows.

## Key Safeguards Applied
1. **Admin Identity Migration & Verified RBAC (`firestore.rules`, `src/firebase.ts`, `server.ts`, `server/emailNotifier.ts`, `.env.example`)**
   - Replaced all code and rule references to `aloksocialmedialogin@gmail.com` with `lampaya.admin@gmail.com`.
   - Kept `request.auth.token.email_verified == true` strictly enforced for administrator privileges (alongside `/admins/{uid}` document membership).
2. **Tightened Firestore Security Rules (`firestore.rules`)**
   - Enforced that `/customers/{uid}` creation must match the signed-in user's authentication email (`incoming().email.lower() == request.auth.token.email.lower()`), preventing profile email spoofing.
   - Required authentication and order ownership (`isSignedIn()` and `getAfter(...bottleOrders/{orderId}).data.customerUid == request.auth.uid`) when creating `/orderTrackers/{trackerHash}`, eliminating unauthenticated tracker writes.
   - Verified zero errors or warnings via `npx eslint firestore.rules` and deployed directly to Firestore.
3. **Server-Side Admin Verification on Status Emails (`server.ts`, `src/services/orderService.ts`)**
   - Protected `POST /api/notifications/order-status` with cryptographic RS256 Firebase ID token verification using Google's public X.509 certificates (no IAM service-account permissions required), requiring a valid, non-expired token with `email_verified: true` matching `lampaya.admin@gmail.com`.
   - Updated `updateOrderStatusAsAdmin` to attach the signed-in admin's Firebase ID token in the `Authorization: Bearer` header.
4. **Express Hardening, Rate Limiting & Validation (`server.ts`, `server/emailNotifier.ts`)**
   - Added security response headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`, `Content-Security-Policy`, and `Strict-Transport-Security` in production) while keeping `X-Frame-Options` unset so embedded previews continue functioning.
   - Disabled `X-Powered-By`, lowered JSON body limit to `64kb`, and added graceful malformed-JSON error handling.
   - Added bounded in-memory IP rate limiting on `/api/reverse-geocode` (30/min) and `/api/notifications/*` (15/min).
   - Validated email formats, reference ID formats, bottle quantity math, coordinate ranges, and allowed order statuses before dispatch, and stripped CR/LF/NUL characters from email headers to prevent header injection.
5. **Upload & Dependency Review**
   - Confirmed uploaded logos (`src/utils/logoProcessor.ts`) are restricted to PNG/JPG/WEBP, capped at 5 MB raw / 360 KB encoded (within the 450 KB Firestore rule cap), sanitized, and re-encoded via HTML5 Canvas to strip metadata.
   - Dependency audit (`bun audit`) reported zero known vulnerabilities across 454 packages.

## PoC Verification
- `GET /api/health` → `200 OK` with `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Content-Security-Policy`, and no `X-Powered-By` header.
- `POST /api/notifications/order-status` without token → `401 {"error":"Authentication required."}`.
- `POST /api/notifications/order-status` with forged JWT → `401 {"error":"Could not verify authentication token."}`.
- `POST /api/notifications/order` with invalid ID/email/zero bottles → `400 {"error":"Invalid or missing required order notification fields."}`.
- `POST /api/notifications/booking` with invalid ID/email → `400 {"error":"Invalid or missing required booking notification fields."}`.
- `GET /api/reverse-geocode?lat=999&lng=200` → `400 {"error":"Invalid latitude or longitude coordinates."}`.
- `npx eslint firestore.rules` → passed cleanly (0 errors, 0 warnings); `deploy_firebase` deployed rules to the active project.

## External Firebase Console Checklist (Manual Actions Required)
These changes cannot be executed from app code alone and should be completed in your Firebase Console:
1. **Create & Verify New Admin Account**: Add `lampaya.admin@gmail.com` in Firebase Authentication and complete email verification (`email_verified: true`).
2. **Revoke Old Admin Access**: Disable or delete `aloksocialmedialogin@gmail.com` in Firebase Authentication and remove its UID document from `/admins` if present.
3. **Enable MFA**: Turn on Multi-Factor Authentication for `lampaya.admin@gmail.com`.
4. **Authorized Domains & Providers**: Review enabled sign-in providers and restrict Authorized Domains to your live production domain(s).
5. **App Check**: Enable Firebase App Check (reCAPTCHA) to protect Firestore and Authentication from automated abuse.
6. **Custom Claims (Optional Upgrade)**: The current hosted project does not support IAM-based Admin SDK calls (`setCustomUserClaims`). If you later want claim-based RBAC, upgrade to a user-owned Google Cloud/Firebase project.
7. **Storage Rules**: If you enable Firebase Storage later, ensure matching access rules and size/MIME limits are configured before storing files there.
