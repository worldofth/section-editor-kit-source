# Human Decision — skt-3-review: Phase 3 (Theme-agnostic live preview)

Timestamp: 2026-09-01T09:06:54Z
Decider: Tom (human, main-thread gate)

## Decision 1 — Code Findings
**Verdict: REQUEST_CHANGES — fix all**

Scope: both findings from the review report Section 1.
- **M1 (Medium)** — Add a dedicated PHPUnit rejection test for `resolveTemplateFile`'s realpath-under-theme-base *escape* vector (the step-3 `str_starts_with($resolved, $base . DIRECTORY_SEPARATOR)` boundary, e.g. a `/theme-evil` sibling that must not pass a `/theme` base). The existing `..` test short-circuits at step 2 and never exercises step 3. Also correct session-010's assumption-log audit, which over-claims this escape test already exists.
- **L1 (Low)** — Correct spec.md AVL rows A1/A2: record the partial advancement (primitives landed + unit-tested this phase) in the Validation Method/Outcome cells while keeping status `Pending` (live closure genuinely deferred to Phase 6).

Both fixes are test/doc-only — no production-code change, so no Sage-path re-verification is required.

## Decision 2 — Lessons
**Verdict: Approve (None)** — the review recommended no new lessons, weight adjustments, summary rewrites, deprecations, or merges. No-op.

## Decision 3 — Template Catalogue
**Verdict: Approve (None)** — the review recommended no template-catalogue changes. No-op.

## Routing
- Decision 1 `REQUEST_CHANGES` → **review-fix step runs** (code remediation for M1 + L1).
- Decisions 2 & 3 have no Approve/Modify entries to apply.
- Not a BLOCK → no task is marked `failed`; the task proceeds to review-fix then documentation.
