# aws-serverless-members-api-sample

Library **Members API** (TypeScript + AWS SAM + Aurora PostgreSQL schema migrations + Redis key-prefix caching), instrumented with **Pismo DryDock** request-level virtual sandbox routing.

## Endpoints
- `POST /members` — Register a library member (`STANDARD` or `PREMIUM`)
- `GET /members/{memberId}` — Fetch member profile (Redis cache with `<sandbox-id>:member:<id>` isolation + Aurora PostgreSQL fallback)
- `POST /members/{memberId}/penalties` — Apply overdue/damage fine balance and evaluate suspension threshold

## Ephemeral Sandbox Isolation
- **W3C `baggage` propagation:** Reads `baggage: sandbox-id=<id>` (or `x-sandbox-id`).
- **Tier 1 (no schema change):** Logical tenant isolation on shared baseline Aurora + key-prefixed Redis (`<sandbox-id>:member:<id>`).
- **Tier 2 (schema migration PR):** Routes to AWS Aurora Fast Clone (`library-aurora-pg-<sandbox-id>`).

## Test Locally
```bash
node --test ./tests/service.test.ts
```

## Deploy with AWS SAM
```bash
sam build
# Baseline:
sam deploy --stack-name library-members-baseline --capabilities CAPABILITY_IAM --resolve-s3 --parameter-overrides Stage=staging SandboxId=""
# Ephemeral PR overlay:
sam deploy --stack-name library-members-pr-42 --capabilities CAPABILITY_IAM --resolve-s3 --parameter-overrides Stage=staging SandboxId=pr-42
```
