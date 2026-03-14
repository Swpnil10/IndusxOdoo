# CoreInventory Module 2 — Backend Deviations List

### Prisma SQLite Pragma Execution
- **Specification:** The blueprint specified using `await prisma.$executeRawUnsafe('PRAGMA journal_mode = WAL');` within `src/config/database.ts`.
- **Deviation:** Prisma `>= 5` causes `executeRawUnsafe` to throw an error (`P2010`) when the raw query returns a result set (which PRAGMAs do in SQLite). We changed this to use `prisma.$queryRawUnsafe()` instead, which cleanly handles queries executing and returning their updated configurations without causing Node to panic.

### Background Jobs Import
- **Specification:** `import { runAnomalyDetection } from './anomalyDetector'; // Module 3`
- **Deviation:** Since we are only executing Module 2, the `anomalyDetector.ts` does not have its explicit anomaly logic. Therefore, I wrote a simple mock function (`runAnomalyDetection`) that logs `[Anomaly Detector] Stubbed for Module 3` to the console so the Node server does not crash on startup when registering `.catch(console.error)`.

### JWT Sign Expiration Parameter
- **Specification:** Setting `expiresIn` directly from `env.JWT_REFRESH_EXPIRY` (string).
- **Deviation:** Forced a cast `as any` in `jwt.sign()` because TypeScript throws type incompatibility issues regarding `SignCallback` vs `SignOptions` overload evaluation for string literals when parsing.

### Seeding (Step 12 Integration)
- **Specification:** `npm run seed` should run cleanly.
- **Deviation:** There are no schema/seeder directions for Module 3 in this document, so `prisma/seed.ts` is temporarily absent until Module 3 is developed.
