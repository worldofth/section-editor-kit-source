---
id: error-handling-theater
title: Error-Handling Theater
applicability: language-agnostic
project_aware: false
---

This schema mirrors `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format; any drift is a finding.

## What it looks for

Error-handling code that has the syntactic shape of error handling but provides no actual error-safety guarantee. The code performs a gesture toward handling errors without meaningfully addressing them. Four primary shapes:

**Swallowed errors** — `catch(e) {}` or `catch(e) { /* ignore */ }`. The error disappears silently. If the wrapped operation fails, the caller receives a falsy value (or nothing) with no indication that an error occurred. Bugs that trigger the swallowed path are invisible in production.

**Log-and-rethrow obscuring the stack** — `catch(e) { console.log(e); throw e; }`. The original error is rethrown but the stack frame is reset, making the original call site harder to diagnose. Variants include wrapping the original error in a generic `new Error('failed')` that drops the cause.

**Return-null-on-error** — `try { ... } catch { return null; }` patterns that silently convert error paths into null/undefined values the caller does not expect. The caller's null-check (if present) is now the only error signal; the error's identity, message, and stack are gone.

**Generic unrecoverable throws** — `throw new Error('failed')` at a path where a more specific error (with the original cause attached) would significantly aid debugging. The finding is not that the throw exists, but that no diagnostic information survives the throw.

## Deterministic pre-filter

none — swallowed errors and log-and-rethrow patterns are detectable via grep but the noise rate makes the candidate set too large; the finder reads the affected files directly.

## Exemplar findings

- GOOD: `src/api/saveHandler.ts:55` — `catch(e) { return null; }` on a network call; the caller at line 72 treats null as success and proceeds to write derived state. The error is silently converted to a null value that triggers a secondary, unrelated failure path.
- BAD: Flagging a try/catch at a well-defined system boundary (e.g., a top-level request handler that catches all errors and returns a 500 response with the error logged) — this is intentional boundary-level error containment, not theater.
- BAD: Flagging `catch(e) { throw new SpecificDomainError('reason', { cause: e }); }` — this re-throws with cause chaining, which preserves diagnostic information.

## Prompt fragment

Read each file and scan try/catch blocks, `.catch()` handlers, and error-path returns. For each candidate:

1. Inspect the catch body. If the body is empty, logs only without rethrowing or surfacing, or returns null/undefined without signalling the error, classify as a finding.
2. If the catch rethrows, check whether the rethrow preserves the original error (via `{ cause: e }` or equivalent). A rethrow without cause that wraps in a generic `new Error('failed')` is a finding.
3. Check the caller's handling of returned null/undefined from error paths — if the caller does not explicitly handle the null-as-error signal, name the secondary impact.
4. Output one finding per handler, citing file:line, the handler type, and the classification (swallowed / log-and-rethrow / return-null / generic-throw).

Do NOT suggest a fix — audit only.

## Do NOT flag

- Don't flag try/catch at well-defined system boundaries where an unhandled error would crash a user-facing surface — a top-level WordPress AJAX handler or REST endpoint that catches all errors and returns a structured error response is intentional boundary-level containment.
- Don't flag log-and-rethrow inside test helpers where the pattern is logging for test-diagnostic purposes, not production error handling — test helpers have different semantics than production paths.
- Don't flag `throw new Error('message')` at genuinely unrecoverable paths where no additional diagnostic context is available (e.g., an assertion guard where the invariant violation IS the full context).
- Don't flag error handling in third-party or generated code included in the project — only project-authored files are in scope.
- Don't flag `.catch(() => {})` on Promises that are explicitly documented as fire-and-forget side effects where failure is intentionally tolerated.

## Lesson references

(none — error-handling-theater is a read-checkable structural category; it detects error-handling patterns that provide no safety guarantee rather than applying a single-discipline lesson. No existing lesson directly codifies error-handling theater patterns for this project.)
