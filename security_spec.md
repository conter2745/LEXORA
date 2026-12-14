# LEXORA Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. Every document under `/users/{userId}` and its subcollections (`vocabProgress`, `quizSessions`) belongs exclusively to `request.auth.uid == userId`.
2. Unauthenticated or unverified-email requests can never read or write any user document or subcollection.
3. Subcollection writes (`vocabProgress`, `quizSessions`) require the parent `/users/{userId}` document to exist (Master Gate).
4. `uid`, `ownerId`, and `createdAt` are immutable once created, and `createdAt` / `updatedAt` must strictly equal `request.time`.
5. Quiz sessions are append-only logs (no updates, only owner creation/reading/deletion).

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Cross-user profile read**: User B attempts `get(/users/userA)` -> DENIED.
2. **Identity spoofing on profile create**: User A creates `/users/userA` with `uid: "userB"` -> DENIED.
3. **Ghost field injection**: User A creates `/users/userA` with extra `isAdmin: true` -> DENIED (`hasOnly` check).
4. **Client-forged timestamp**: User A creates `/users/userA` with `createdAt: "2020-01-01T00:00:00Z"` -> DENIED (`request.time` check).
5. **Unverified email write**: Unverified user writes `/users/userA` -> DENIED (`email_verified == true` check).
6. **Negative XP poisoning**: User A updates `/users/userA` with `xp: -500` -> DENIED (`xp >= 0`).
7. **Unbounded array exhaustion**: User A updates `completedLessons` with 500 items -> DENIED (`size() <= 100`).
8. **Invalid level enum**: User A sets `level: "SUPER"` -> DENIED.
9. **Orphaned vocabProgress write**: User A creates `/users/userA/vocabProgress/word1` when `/users/userA` does not exist -> DENIED (`exists` Master Gate).
10. **ID poisoning**: User A writes `/users/userA/vocabProgress/bad$id/..` -> DENIED (`isValidId`).
11. **Vocab owner spoofing**: User A creates `/users/userA/vocabProgress/w1` with `ownerId: "userB"` -> DENIED.
12. **Blanket list query**: User B runs `list(/users/userA/quizSessions)` -> DENIED.
