# Tasks — LIB-209: Damaged-Item Incident Reporting, Replacement Fee Assessment & Book Retirement
> Repository: `ajanardhanan/aws-serverless-members-api-sample` | Linked RFC: `RFC-LIB-209-v1`

## Implementation & Verification Checklist
- [ ] Implement business rules & contract updates for R-MEMBERS-01, R-MEMBERS-02, R-MEMBERS-03, R-MEMBERS-04
- [ ] Add unit + consumer-driven contract tests covering happy path, error codes, and idempotency
- [ ] Verify DryDock sandbox isolation (W3C baggage / SNS filter policy / data prefixing)
- [ ] Run verification suite: `node --test ./tests/service.test.ts` · `npm run build` · `sam validate`