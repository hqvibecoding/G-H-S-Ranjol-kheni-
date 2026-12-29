# Security Specification & Red Team Verification Plan

## 1. Data Invariants
1. Public visitors have read-only access to published institutional records (`collegeInfo`, `faculty`, `academicResults`, `events`, `eventCategories`, `sports`, `videos`, `drawings`, `achievements`, `timeline`, `meta`) and ONLY consented student profiles (`students` where `consentConfirmed == true`).
2. Public visitors and unverified users can NEVER create, update, or delete any document in any collection.
3. Admin access requires Firebase Authentication with `request.auth.token.email_verified == true` AND either one of the authorized bootstrapped admin emails (`hellovibecoding@gmail.com`, `manjunathanr123456@gmail.com`, `vishnusinghthakur.n@gmail.com`) or an active record in `/admins/{request.auth.uid}`.
4. Only a bootstrapped super admin can create, update, or delete `/admins/{uid}` role records; a signed-in user may read only their own `/admins/{request.auth.uid}` document to verify role membership.
5. Every write validates exact allowed keys (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update), strict type checks, string `.size()` bounds, safe URL schemes (`http://`, `https://`, `/assets/`, `/src/assets/`), array `.size()` limits (checking first and last element types/lengths), valid document ID regex (`^[a-zA-Z0-9_\-]+$`), immutable `createdAt`, and server-enforced `request.time` timestamps.
6. Media deletions and replacements in the Admin Studio run against Firestore first, then delete orphaned managed Cloudinary assets (`ghs_school/images/` and `ghs_school/videos/`) via authenticated, rate-limited server endpoints using server-side secrets.

## 2. Adversarial Payloads
1. **Unauthenticated Write**: `{ fullName: "Spoof", ... }` sent with `auth = null` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection on Create**: Valid `faculty`, `drawings`, or `achievements` payload + extra `{ isVerifiedAdmin: true }` -> `PERMISSION_DENIED` (`hasOnly` rejects).
3. **Unverified Email Admin Spoof**: `auth = { token: { email: "hellovibecoding@gmail.com", email_verified: false } }` writing to any collection -> `PERMISSION_DENIED`.
4. **Self-Assigned Admin Escalation**: Regular signed-in user writing `/admins/{ownUid}` with `{ role: "super_admin" }` -> `PERMISSION_DENIED`.
5. **PII Scraping on `/admins`**: Signed-in non-admin calling `list` or `get` on `/admins/otherUid` -> `PERMISSION_DENIED`.
6. **ID Poisoning Attack**: Admin creating `/drawings/a..1500chars..` -> `PERMISSION_DENIED` (`isValidId` fails).
7. **Unsafe URL Scheme Injection**: Admin writing `javascript:alert(1)` in `drawings.mediaUrl` or `achievements.photoUrl` -> `PERMISSION_DENIED` (`isSafeUrl` fails).
8. **Unconsented Student Public Read**: Public user reading `/students/s1` where `consentConfirmed == false` -> `PERMISSION_DENIED`.
9. **Timestamp Forgery on Create**: Admin writing `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()` -> `PERMISSION_DENIED` (`incoming().createdAt == request.time`).
10. **Immutable `createdAt` Tampering on Update**: Admin updating `drawings` or `achievements` while modifying `createdAt` -> `PERMISSION_DENIED`.
11. **Array Overflow / Trailing Poisoning**: Admin writing `galleryImages` with 25 URLs or non-string trailing element -> `PERMISSION_DENIED`.
12. **Unauthenticated Cloud Media Deletion**: Unauthenticated `POST /api/cloudinary/delete` -> HTTP `401`.
