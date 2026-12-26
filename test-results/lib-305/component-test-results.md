# Component Test Run Results — LIB-305 (aws-serverless-members-api-sample)

| Field | Value |
|---|---|
| **Epic** | `LIB-305` — Overdue Loan Late-Fee Notification & Member Suspension |
| **Repository** | `ajanardhanan/aws-serverless-members-api-sample` |
| **Source Modified** | `src/index.ts` |
| **Component Test File** | `tests/component/lib-305.component.test.ts` |
| **DryDock Sandbox** | `lib-305` (https://drydock-deploy-platform-421581751516.us-central1.run.app) |
| **Executed At** | 2026-12-26T17:01:28.434Z |
| **Result** | **5 Passed / 0 Failed** (1226ms) |

## Executed Test Cases
| Suite | Test Case | Status | Duration |
|---|---|---|---|
| Component Test (node --test) | R-MEMBERS-01: rejects requests missing idempotency correlationId | **PASS** | 3ms |
| Component Test (node --test) | R-MEMBERS-02: enforces epic domain thresholds and propagates W3C sandbox baggage | **PASS** | 0ms |
| Component Test (node --test) | R-MEMBERS-03: keeps baseline traffic isolated with zero sandbox baggage header | **PASS** | 1ms |
| Component Test (node --test) | R-MEMBERS-04: flags damaged returns for quarantine and reports epic metadata | **PASS** | 0ms |
| Existing Repo Regression | isolates Redis cache keys and Aurora clone state between baseline and ephemeral PR | **PASS** | 118ms |

## Raw `node --test` Runner Output
```text
▶ aws-serverless-members-api-sample — LIB-305 (src/index.ts)
  ✔ R-MEMBERS-01: rejects requests missing idempotency correlationId (3.198452ms)
  ✔ R-MEMBERS-02: enforces epic domain thresholds and propagates W3C sandbox baggage (0.30625ms)
  ✔ R-MEMBERS-03: keeps baseline traffic isolated with zero sandbox baggage header (0.912621ms)
  ✔ R-MEMBERS-04: flags damaged returns for quarantine and reports epic metadata (0.302881ms)
✔ aws-serverless-members-api-sample — LIB-305 (src/index.ts) (10.359126ms)
▶ members-api standalone sandbox isolation
  ✔ isolates Redis cache keys and Aurora clone state between baseline and ephemeral PR (118.12412ms)
✔ members-api standalone sandbox isolation (124.309672ms)
ℹ tests 5
ℹ suites 2
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 962.151331
```