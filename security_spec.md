# Security Specification — EthioInnovate

## 1. Data Invariants
1. **PII Isolation (`users/{userId}`)**: User documents contain private `email` and account details; only the owning user (`request.auth.uid == userId`) or a verified administrator (`isAdmin()`) may read or write them. Self-registration MUST enforce `verificationStatus == 'pending'` (or `'unverified'`); users cannot self-verify.
2. **Draft Protection (`innovations/{innovationId}`)**: Innovations with `status == 'draft'` are strictly private to `authorId == request.auth.uid` and admins. Public discovery queries can only read/list non-draft innovations.
3. **Challenge Governance (`challenges/{challengeId}`)**: Non-approved challenges (`approvalStatus != 'approved'`) are readable only by `ownerId == request.auth.uid` or admins. Only admins may change `approvalStatus` to `'approved'`.
4. **Evaluation Integrity (`evaluations/{evaluationId}`)**: An evaluation cannot exist without an existing `innovationId` verified via `exists()`. Evaluators cannot evaluate their own innovation (`innovationAuthorId != request.auth.uid` unless admin). All 7 rubric scores must be integers in `[1, 10]`. Finalized evaluations (`status == 'finalized'`) are locked against non-admin updates.
5. **Implementation & Partnership Lineage**: Every `Milestone` and `Partnership` must reference an existing `innovationId` via `exists()`.
6. **Immutable Ownership & Temporal Integrity**: `createdAt == request.time` on create; `updatedAt == request.time` on update; `authorId`, `ownerId`, `evaluatorId`, `partnerId`, and `createdAt` remain immutable after creation.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Verify Spoof**: Creating `/users/u1` with `verificationStatus: "verified"` by non-admin -> `PERMISSION_DENIED`.
2. **PII Blanket Read**: User B calling `get(/users/u1)` or `list(/users)` -> `PERMISSION_DENIED`.
3. **Shadow Ghost Field on Innovation**: Creating `/innovations/i1` with an extra undeclared `isFeaturedByAdmin: true` key -> `PERMISSION_DENIED`.
4. **Author Spoofing**: User A creating `/innovations/i2` with `authorId: "userB"` -> `PERMISSION_DENIED`.
5. **Draft Scraping**: Unauthenticated or User B querying `/innovations` where `status == 'draft'` -> `PERMISSION_DENIED`.
6. **Challenge Self-Approval**: Challenge owner updating `/challenges/c1` to set `approvalStatus: "approved"` -> `PERMISSION_DENIED`.
7. **Orphan Evaluation**: Creating `/evaluations/e1` referencing non-existent `innovationId: "fake_id"` -> `PERMISSION_DENIED`.
8. **Score Range Poisoning**: Submitting `originalityScore: 999` or string `"10"` -> `PERMISSION_DENIED`.
9. **Terminal State Mutation**: Modifying an evaluation after `status == 'finalized'` by non-admin -> `PERMISSION_DENIED`.
10. **Path ID Poisoning**: Attempting to write `/innovations/bad$id/with/invalid!chars` or >128 char ID -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Passing backdated `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
12. **Email Spoofing**: Admin email check with `email_verified == false` -> `PERMISSION_DENIED`.
