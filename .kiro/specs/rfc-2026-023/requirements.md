# Requirements — RFC-2026-023: Waitlist Holds & Pickup Reservation
> Repository: `ajanardhanan/aws-serverless-members-api-sample` | RFC: `RFC-2026-023-v1` | Revision: v1
## EARS Acceptance Criteria
- **R-MEMBERS-01**: WHEN `aws-serverless-members-api-sample` handles a request/event for "Waitlist Holds & Pickup Reservation", it SHALL enforce: | Tier | Significant (new book state + hold queue + claim contract) |.
- **R-MEMBERS-02**: IF inbound traffic or SNS events carry `sandbox-id`, THEN `aws-serverless-members-api-sample` SHALL isolate state across Aurora PostgreSQL, Redis and propagate `baggage: sandbox-id` downstream.
- **R-MEMBERS-03**: WHEN duplicate requests or SQS redeliveries arrive, `aws-serverless-members-api-sample` SHALL remain strictly idempotent without side-effect duplication.
- **R-MEMBERS-04**: WHILE operating under sandbox load, `aws-serverless-members-api-sample` SHALL keep p99 latency <= 120ms and zero baseline data/queue pollution.