# TODO: Fix "cannot complete sale order option"

## Steps:
1. [x] Update sales/route.ts: Add stock validation, wrap in Prisma transaction for atomicity.
2. [x] Run Prisma migration if schema changed (none now).
3. [ ] Test sale completion: sufficient/insufficient stock cases.
4. [x] Prisma generate and restart dev server.
5. [x] Verify frontend integration (if applicable).
6. [ ] Mark