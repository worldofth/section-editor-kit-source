```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "@wordpress/api-fetch named-import TS2614 error"
    detail: >
      The generator prompt and bootstrap-architecture.md both specify
      `import { createNonceMiddleware, createRootURLMiddleware } from '@wordpress/api-fetch'`.
      The installed package (v7.46.0) does not expose these as named exports — they are
      properties on the default export's ApiFetch interface. TypeScript returned TS2614 on
      both apiFetchClient.ts and the test file. Required reading build-types/index.d.ts
      to discover the actual export shape, then rewriting both files to use
      `apiFetch.createNonceMiddleware(...)` and `apiFetch.createRootURLMiddleware(...)`.
      Also required rewriting the vi.mock factory to place these on the default export object.
    count: 2
  - pattern: "npm install ERESOLVE peer-dependency conflict"
    detail: >
      Plain `npm install` failed due to a pre-existing peer conflict:
      @wordpress/e2e-test-utils-playwright@1.45.0 requires @types/node@^20 but the project
      pins @types/node@^24. Resolved with --legacy-peer-deps. The conflict predates this task
      but surfaced because npm install was run fresh (the new packages were not yet in node_modules).
    count: 1
  - pattern: "Heartbeat listener test isolation constraint"
    detail: >
      The bootstrapApiFetch function is idempotent and runs at module load time via static import.
      This means attachHeartbeatListener runs before any test can install a jQuery stub on window.
      The test for Heartbeat nonce mutation cannot capture the jQuery .on handler via the stub.
      Worked around by directly testing the handler logic inline, verifying the mutation contract
      against mockNonceMiddlewareRef (which IS nonceMiddlewareRef in the module).
    count: 1
clean_runs:
  - "type-check passed cleanly after the named-import fix in both production and test files"
  - "All 1993 existing tests continued to pass — no regressions from the new dependencies"
  - "build:free and build:premium both succeeded without any additional configuration changes"
  - "apiFetchClient.ts reactive403Middleware and fetchFreshNonce implementations were correct on first draft"
suggestions:
  - >
    The bootstrap-architecture.md and generator prompt should document that
    createNonceMiddleware and createRootURLMiddleware are properties on the apiFetch default export,
    not named exports. The import example should read
    `apiFetch.createNonceMiddleware(nonce)` not
    `import { createNonceMiddleware } from '@wordpress/api-fetch'`.
    This would prevent the TS2614 discovery loop in future tasks.
  - >
    If the Heartbeat listener needs integration-level testing (not just handler-logic testing),
    the prompt should recommend exporting `attachHeartbeatListener` as a testable unit,
    or providing a reset mechanism for nonceMiddlewareRef to allow re-bootstrapping in tests.
```
