# Tasks — LIB-208: Scheduled Recall & Branch Maintenance Closure (Forced Early Return + Bulk Due-Date Extension
> Repository: `ajanardhanan/aws-serverless-members-api-sample` | Linked RFC: `RFC-LIB-208-v1`

## Implementation & Verification Checklist
- [ ] Implement business rules & contract updates for R-MEMBERS-01, R-MEMBERS-02, R-MEMBERS-03, R-MEMBERS-04
- [ ] Add unit + consumer-driven contract tests covering happy path, error codes, and idempotency
- [ ] Verify DryDock sandbox isolation (W3C baggage / SNS filter policy / data prefixing)
- [ ] Run verification suite: `node --test ./tests/service.test.ts` · `npm run build` · `sam validate`