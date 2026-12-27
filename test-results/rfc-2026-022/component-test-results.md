# Component Test Run Results — RFC-2026-022 (aws-serverless-members-api-sample)

| Field | Value |
|---|---|
| **Epic** | `RFC-2026-022` — Book Quarantine on Loan Dispute (event-driven) |
| **Repository** | `ajanardhanan/aws-serverless-members-api-sample` |
| **Source Modified** | `src/index.ts` |
| **Component Test File** | `tests/component/rfc-2026-022.component.test.ts` |
| **DryDock Sandbox** | `rfc-2026-022` (https://drydock-deploy-platform-421581751516.us-central1.run.app) |
| **Executed At** | 2026-12-27T01:33:53.426Z |
| **Result** | **5 Passed / 0 Failed** (1007ms) |

## Executed Test Cases
| Suite | Test Case | Status | Duration |
|---|---|---|---|
| Component Test (node --test) | R-MEMBERS-01: rejects requests missing idempotency correlationId | **PASS** | 57ms |
| Component Test (node --test) | R-MEMBERS-02: enforces epic domain thresholds and propagates W3C sandbox baggage | **PASS** | 0ms |
| Component Test (node --test) | R-MEMBERS-03: keeps baseline traffic isolated with zero sandbox baggage header | **PASS** | 1ms |
| Component Test (node --test) | R-MEMBERS-04: flags damaged returns for quarantine and reports epic metadata | **PASS** | 0ms |
| Existing Repo Regression | isolates Redis cache keys and Aurora clone state between baseline and ephemeral PR | **PASS** | 104ms |

## Raw `node --test` Runner Output
```text
▶ aws-serverless-members-api-sample — RFC-2026-022 (src/index.ts)
  ✔ R-MEMBERS-01: rejects requests missing idempotency correlationId (56.768056ms)
  ✔ R-MEMBERS-02: enforces epic domain thresholds and propagates W3C sandbox baggage (0.338753ms)
  ✔ R-MEMBERS-03: keeps baseline traffic isolated with zero sandbox baggage header (1.076248ms)
  ✔ R-MEMBERS-04: flags damaged returns for quarantine and reports epic metadata (0.225825ms)
✔ aws-serverless-members-api-sample — RFC-2026-022 (src/index.ts) (60.227749ms)
▶ members-api standalone sandbox isolation
  ✔ isolates Redis cache keys and Aurora clone state between baseline and ephemeral PR (103.986934ms)
✔ members-api standalone sandbox isolation (105.263673ms)
ℹ tests 5
ℹ suites 2
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 803.62668
```