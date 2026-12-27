# Component Test Run Results — LIB-209 (aws-serverless-members-api-sample)

| Field | Value |
|---|---|
| **Epic** | `LIB-209` — Damaged-Item Incident Reporting, Replacement Fee Assessment & Book Retirement |
| **Repository** | `ajanardhanan/aws-serverless-members-api-sample` |
| **Source Modified** | `src/index.ts` |
| **Component Test File** | `tests/component/lib-209.component.test.ts` |
| **DryDock Sandbox** | `lib-209` (https://drydock-deploy-platform-421581751516.us-central1.run.app) |
| **Executed At** | 2026-12-27T01:46:12.026Z |
| **Result** | **0 Passed / 1 Failed** (503ms) |

## Executed Test Cases
| Suite | Test Case | Status | Duration |
|---|---|---|---|
| Component Test (node --test) | aws-serverless-members-api-sample: tests/service.test.ts + tests/component/lib-209.component.test.ts | **FAIL** | 503ms |

## Raw `node --test` Runner Output
```text
file:///tmp/sdd-repo-aws-serverless-members-api-sample-1798335974981-3a41/src/index.ts:454
export function evaluateLIB208Policy(input                   )                     {
       ^

SyntaxError: Identifier 'evaluateLIB208Policy' has already been declared
    at compileSourceTextModule (node:internal/modules/esm/utils:319:16)
    at ModuleLoader.moduleStrategy (node:internal/modules/esm/translators:89:18)
    at ModuleLoader.<anonymous> (node:internal/modules/esm/translators:681:10)
    at #translate (node:internal/modules/esm/loader:438:20)
    at afterLoad (node:internal/modules/esm/loader:506:29)
    at ModuleLoader.loadAndTranslate (node:internal/modules/esm/loader:511:12)
    at #getOrCreateModuleJobAfterResolve (node:internal/modules/esm/loader:564:36)
    at afterResolve (node:internal/modules/esm/loader:611:52)
    at ModuleLoader.getOrCreateModuleJob (node:internal/modules/esm/loader:617:12)
    at ModuleJob.syncLink (node:internal/modules/esm/module_job:276:33)

Node.js v24.24.0
✖ /tmp/sdd-repo-aws-serverless-members-api-sample-1798335974981-3a41/tests/component/lib-209.component.test.ts (366.579114ms)
file:///tmp/sdd-repo-aws-serverless-members-api-sample-1798335974981-3a41/src/index.ts:454
export function evaluateLIB208Policy(input                   )                     {
       ^

SyntaxError: Identifier 'evaluateLIB208Policy' has already been declared
    at compileSourceTextModule (node:internal/modules/esm/utils:319:16)
    at ModuleLoader.moduleStrategy (node:internal/modules/esm/translators:89:18)
    at ModuleLoader.<anonymous> (node:internal/modules/esm/translators:681:10)
    at #translate (node:internal/modules/esm/loader:438:20)
    at afterLoad (node:internal/modules/esm/loader:506:29)
    at ModuleLoader.loadAndTranslate (node:internal/modules/esm/loader:511:12)
    at #getOrCreateModuleJobAfterResolve (node:internal/modules/esm/loader:564:36)
    at afterResolve (node:internal/modules/esm/loader:611:52)
    at ModuleLoader.getOrCreateModuleJob (node:internal/modules/esm/loader:617:12)
    at ModuleJob.syncLink (node:internal/modules/esm/module_job:276:33)

Node.js v24.24.0
✖ /tmp/sdd-repo-aws-serverless-members-api-sample-1798335974981-3a41/tests/service.test.ts (367.547429ms)
ℹ tests 2
ℹ suites 0
ℹ pass 0
ℹ fail 2
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 386.988461

✖ failing tests:

test at tests/component/lib-209.component.test.ts:1:1
✖ /tmp/sdd-repo-aws-serverless-members-api-sample-1798335974981-3a41/tests/component/lib-209.component.test.ts (366.579114ms)
  'test failed'

test at tests/service.test.ts:1:1
✖ /tmp/sdd-repo-aws-serverless-members-api-sample-1798335974981-3a41/tests/service.test.ts (367.547429ms)
  'test failed'
```