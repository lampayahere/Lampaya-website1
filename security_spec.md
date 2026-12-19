# LAMPAYA Firestore Security Specification (Phase 0 + Customer Accounts)

## 1. Data Invariants
1. **Bottle Order Math Integrity**: `qty250Bottles == qty250Packets * 48`, `qty500Bottles == qty500Packets * 24`, `qty1000Bottles == qty1000Packets * 12`, and `totalBottles == qty250Bottles + qty500Bottles + qty1000Bottles > 0`.
2. **Initial Order State & Ownership**: Every newly submitted bottle order MUST be created by a signed-in customer (`incoming().customerUid == request.auth.uid`), MUST start with `status == 'Order Received'`, and `createdAt == request.time`, `updatedAt == request.time`. Legacy orders without `customerUid` remain intact for admin status updates.
3. **Atomic Tracker Creation**: A `bottleOrders/{orderId}` creation MUST atomically create both `orderTrackers/{mobileTrackerHash}` and `orderTrackers/{emailTrackerHash}` in the same batch (`existsAfter`), and if `hasLogo == true`, MUST atomically create `orderLogos/{orderId}`.
4. **Customer Profile & PII Isolation**: `/customers/{uid}` holds zero passwords or privilege/role fields, requires `incoming().email` to match `request.auth.token.email`, is readable/writable ONLY by its owner (`request.auth.uid == uid`), and listable ONLY by `isAdmin()`. Customers can read/list ONLY their own `/bottleOrders` (`resource.data.customerUid == request.auth.uid`) and never other customers' orders. `orderTrackers/{trackerHash}` holds zero PII, forbids `list` queries, and requires authenticated order ownership on `create`.
5. **Logo Safety**: `orderLogos/{orderId}` accepts only raster `image/png`, `image/jpeg`, `image/webp` data URLs capped at 450,000 bytes, cannot exist without a matching `bottleOrders/{orderId}`, is immutable after creation, and is readable only by admins or the order's owning customer.
6. **Admin Verification**: `isAdmin()` requires `request.auth != null` AND either `request.auth.token.admin == true`, `(request.auth.token.email == 'lampaya.admin@gmail.com' && request.auth.token.email_verified == true)`, OR `exists(/databases/$(database)/documents/admins/$(request.auth.uid))`. Customer registration cannot elevate privileges. Server-side `/api/notifications/order-status` verifies the Firebase ID token signature (RS256 against Google public X.509 certificates) and requires either a verified admin email or the `admin` custom claim.
7. **Terminal State Protection**: Non-admins cannot update or delete orders, trackers, logos, or consultations. Customers can update only editable personal/business profile fields on `/customers/{uid}` while `uid`, `email`, and `createdAt` remain immutable.

## 2. Adversarial Payloads Blocked
1. Unauthenticated `list` or `get` on `/customers` or `/bottleOrders` -> `PERMISSION_DENIED`
2. Authenticated customer reading or listing another customer's `/customers/{otherUid}` or `/bottleOrders` -> `PERMISSION_DENIED`
3. Customer registering with shadow `role: "admin"` or `password` field in `/customers/{uid}` -> `PERMISSION_DENIED`
4. Unauthenticated bottle order create or order create with forged `customerUid != request.auth.uid` -> `PERMISSION_DENIED`
5. Bottle order create with `status: "Delivered"` or falsified bottle count -> `PERMISSION_DENIED`
6. Bottle order create without companion `orderTrackers` batch docs or client-spoofed `createdAt` -> `PERMISSION_DENIED`
7. Customer updating or deleting a submitted order -> `PERMISSION_DENIED`
8. Spoofed admin email with `email_verified: false` reading `/customers` or `/bottleOrders` -> `PERMISSION_DENIED`
9. Non-admin authenticated user writing `/admins/{uid}` -> `PERMISSION_DENIED`
10. Unauthenticated or non-owner `orderTrackers/{hash}` creation -> `PERMISSION_DENIED`
11. Customer registering `/customers/{uid}` with an email different from `request.auth.token.email` -> `PERMISSION_DENIED`
12. Calling `POST /api/notifications/order-status` without a valid verified admin Firebase ID token -> `401 Unauthorized` / `403 Forbidden`
