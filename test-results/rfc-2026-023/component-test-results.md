# Component Test Run Results — RFC-2026-023 (aws-serverless-members-api-sample)

| Field | Value |
|---|---|
| **Epic** | `RFC-2026-023` — Waitlist Holds & Pickup Reservation |
| **Repository** | `ajanardhanan/aws-serverless-members-api-sample` |
| **Source Modified** | `src/index.ts` |
| **Component Test File** | `tests/component/rfc-2026-023.component.test.ts` |
| **DryDock Sandbox** | `rfc-2026-023` (https://drydock-deploy-platform-421581751516.us-central1.run.app) |
| **Executed At** | 2026-12-27T01:36:15.013Z |
| **Result** | **5 Passed / 0 Failed** (646ms) |

## Executed Test Cases
| Suite | Test Case | Status | Duration |
|---|---|---|---|
| Component Test (node --test) | R-MEMBERS-01: rejects requests missing idempotency correlationId | **PASS** | 1ms |
| Component Test (node --test) | R-MEMBERS-02: enforces epic domain thresholds and propagates W3C sandbox baggage | **PASS** | 1ms |
| Component Test (node --test) | R-MEMBERS-03: keeps baseline traffic isolated with zero sandbox baggage header | **PASS** | 1ms |
| Component Test (node --test) | R-MEMBERS-04: flags damaged returns for quarantine and reports epic metadata | **PASS** | 0ms |
| Existing Repo Regression | isolates Redis cache keys and Aurora clone state between baseline and ephemeral PR | **PASS** | 97ms |

## Raw `node --test` Runner Output
```text
▶ aws-serverless-members-api-sample — RFC-2026-023 (src/index.ts)
  ✔ R-MEMBERS-01: rejects requests missing idempotency correlationId (1.280875ms)
  ✔ R-MEMBERS-02: enforces epic domain thresholds and propagates W3C sandbox baggage (0.638369ms)
  ✔ R-MEMBERS-03: keeps baseline traffic isolated with zero sandbox baggage header (0.8589ms)
  ✔ R-MEMBERS-04: flags damaged returns for quarantine and reports epic metadata (0.244825ms)
✔ aws-serverless-members-api-sample — RFC-2026-023 (src/index.ts) (52.668408ms)
▶ members-api standalone sandbox isolation
  ✔ isolates Redis cache keys and Aurora clone state between baseline and ephemeral PR (97.442827ms)
✔ members-api standalone sandbox isolation (99.273625ms)
ℹ tests 5
ℹ suites 2
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 568.29163
```