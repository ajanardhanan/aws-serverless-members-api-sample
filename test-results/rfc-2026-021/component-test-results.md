# Component Test Run Results — RFC-2026-021 (aws-serverless-members-api-sample)

| Field | Value |
|---|---|
| **Epic** | `RFC-2026-021` — Book Availability & Reservation Locking |
| **Repository** | `ajanardhanan/aws-serverless-members-api-sample` |
| **Source Modified** | `src/index.ts` |
| **Component Test File** | `tests/component/rfc-2026-021.component.test.ts` |
| **DryDock Sandbox** | `rfc-2026-021` (https://drydock-deploy-platform-421581751516.us-central1.run.app) |
| **Executed At** | 2026-12-27T01:31:34.412Z |
| **Result** | **5 Passed / 0 Failed** (381ms) |

## Executed Test Cases
| Suite | Test Case | Status | Duration |
|---|---|---|---|
| Component Test (node --test) | R-MEMBERS-01: rejects requests missing idempotency correlationId | **PASS** | 1ms |
| Component Test (node --test) | R-MEMBERS-02: enforces epic domain thresholds and propagates W3C sandbox baggage | **PASS** | 0ms |
| Component Test (node --test) | R-MEMBERS-03: keeps baseline traffic isolated with zero sandbox baggage header | **PASS** | 1ms |
| Component Test (node --test) | R-MEMBERS-04: flags damaged returns for quarantine and reports epic metadata | **PASS** | 0ms |
| Existing Repo Regression | isolates Redis cache keys and Aurora clone state between baseline and ephemeral PR | **PASS** | 28ms |

## Raw `node --test` Runner Output
```text
▶ aws-serverless-members-api-sample — RFC-2026-021 (src/index.ts)
  ✔ R-MEMBERS-01: rejects requests missing idempotency correlationId (1.165697ms)
  ✔ R-MEMBERS-02: enforces epic domain thresholds and propagates W3C sandbox baggage (0.224889ms)
  ✔ R-MEMBERS-03: keeps baseline traffic isolated with zero sandbox baggage header (0.622751ms)
  ✔ R-MEMBERS-04: flags damaged returns for quarantine and reports epic metadata (0.187933ms)
✔ aws-serverless-members-api-sample — RFC-2026-021 (src/index.ts) (3.514595ms)
▶ members-api standalone sandbox isolation
  ✔ isolates Redis cache keys and Aurora clone state between baseline and ephemeral PR (28.18442ms)
✔ members-api standalone sandbox isolation (29.344001ms)
ℹ tests 5
ℹ suites 2
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 318.971654
```