# Design — LIB-208: Scheduled Recall & Branch Maintenance Closure (Forced Early Return + Bulk Due-Date Extension
> Repository: `ajanardhanan/aws-serverless-members-api-sample` | SME: Members & Penalties SME (@members-codeowners) | Domain: accounts (http-api)

## Interfaces & Events
- GET /members/{memberId} — returns member profile, tier (`STANDARD | PREMIUM`), standing (`ACTIVE | SUSPENDED`), and fine balance
- POST /members/{memberId}/penalties — idempotently applies penalty delta and transitions status to `SUSPENDED` when threshold reached
- Aurora PostgreSQL migration in `migrations/` + Redis key prefix `<sandbox-id>:member:<id>`

## Technical & DryDock Isolation Contract
- Tier-2 ephemeral sandbox clones `library-aurora-pg` via DryDock Aurora Fast Clone; Redis keys prefixed with `<sandbox-id>:`.
- Backward-compatible Expand-phase SQL migration (nullable column + default) so baseline traffic never breaks.
- Returns HTTP 403 `MEMBER_SUSPENDED` with current penalty balance when ineligible borrower requests a hold or loan.

## Target Files
- `src/handlers/members.ts (eligibility & suspension state machine)`
- `src/repositories/members-store.ts (Aurora PostgreSQL query + Redis cache invalidation)`
- `migrations/002_penalty_suspension_rules.sql (backward-compatible Expand migration)`
- `drydock.yaml (verify Aurora Fast Clone & Redis prefix rules)`