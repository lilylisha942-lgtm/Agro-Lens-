# AgroLens AI Firestore Security Specification

## 1. Data Invariants
- Every `/users/{userId}` profile document belongs exclusively to `request.auth.uid == userId`.
- Every `/users/{userId}/scans/{scanId}` and `/users/{userId}/tasks/{taskId}` document must belong to an existing parent user profile at `/users/{userId}` and carry `userId == request.auth.uid`.
- Document IDs (`userId`, `scanId`, `taskId`) must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
- `createdAt` is immutable and must equal `request.time` on creation; `updatedAt` must equal `request.time` on both create and update.
- `ScanRecord` documents cannot have arbitrary extra shadow fields and bound array sizes (`<= 8` items) and string sizes.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Fail with PERMISSION_DENIED)
1. Unauthenticated read of `/users/user_1`.
2. Unauthenticated write to `/users/user_1/scans/scan_1`.
3. Cross-user read of `/users/other_uid/scans/scan_1` while signed in as `user_1`.
4. Cross-user write attempting to spoof `userId: "other_uid"` in `/users/user_1/scans/scan_1`.
5. Shadow-field injection on `/users/user_1` with `{ ..., isAdmin: true }`.
6. Oversized ID poisoning (`scanId` > 128 chars or containing invalid symbols).
7. Oversized `summary` (> 1500 chars) on `ScanRecord`.
8. Client-spoofed `createdAt` timestamp not equal to `request.time`.
9. Updating immutable `createdAt` or `userId` on an existing `CalendarTask`.
10. Invalid `scanType: "water"` outside `["leaf", "soil"]`.
11. Unbounded `recommendations` array (> 8 elements) on `ScanRecord`.
12. Creating a `ScanRecord` or `CalendarTask` without a valid existing parent `/users/{userId}` document.
