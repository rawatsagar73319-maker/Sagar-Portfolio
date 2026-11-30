# Security Specification — Sagar Portfolio & Personal AI Studio

## 1. Data Invariants
1. A `UserProfile` (`/users/{userId}`) can only be read or written by the authenticated user whose `request.auth.uid == userId` and `email_verified == true`.
2. PII (`email`) is isolated under `/users/{userId}/private/info`, accessible only to the owning `userId` with verified email.
3. A `ChatSession` (`/users/{userId}/chats/{sessionId}`) requires a parent `/users/{userId}` document (`exists()`), strict `ownerId == request.auth.uid`, valid `^[a-zA-Z0-9_\-]+$` IDs, bounded `messages.size() <= 40`, and immutable `ownerId`/`sessionId`/`createdAt`.
4. A `PortfolioInquiry` (`/inquiries/{inquiryId}`) can only be created with `status == 'submitted'`, `ownerId == request.auth.uid`, `createdAt == request.time`, and bounded fields. Only the portfolio admin (`ooysagar07@gmail.com` with `email_verified == true`) can transition `status` to `'reviewed'`.
5. No blanket `list` queries are permitted: `allow list` strictly evaluates `resource.data.ownerId == request.auth.uid || isAdmin()`.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated read/write** on `/users/u1` or `/inquiries/inq1`.
2. **Unverified email write** (`email_verified: false`) attempting to create `/users/u1`.
3. **UID Spoofing** on `/users/u1` where `data.uid != request.auth.uid`.
4. **Shadow Ghost Field** on `/users/u1` containing `{ uid: "u1", displayName: "Sagar", updatedAt: serverTimestamp, isAdmin: true }`.
5. **Cross-user PII Read** on `/users/u2/private/info` by authenticated user `u1`.
6. **Orphaned Chat Creation** under `/users/u1/chats/c1` when `/users/u1` does not exist.
7. **Chat Owner Impersonation** creating `/users/u1/chats/c1` with `ownerId: "u2"`.
8. **Invalid ID Poisoning** creating `/users/u1/chats/bad..id$$$`.
9. **Oversized Message Array (DoW)** writing 41+ items to `ChatSession.messages`.
10. **Client-Spoofed Timestamp** writing `createdAt` not equal to `request.time`.
11. **Terminal Status Tampering** non-admin user updating `PortfolioInquiry.status` to `'reviewed'`, or modifying an already `'reviewed'` inquiry.
12. **Blanket Inquiry Scraping** calling `list` on `/inquiries` without filtering `where('ownerId', '==', uid)`.
