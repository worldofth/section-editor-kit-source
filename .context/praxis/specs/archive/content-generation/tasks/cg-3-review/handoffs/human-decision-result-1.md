# Human Decision Result — cg-3-review (Phase 3 review, draft-de-AI loop)

Recorded from the main-thread human-decision gate. Review verdict recommendation was APPROVE; the human elected to land the low-severity fix now rather than defer it.

## Decision 1: Code Findings — REQUEST_CHANGES (scoped)

- Critical: None
- High: None
- Medium: None
- Low: **L1** — catalogue-registration grep pattern (`^### .draft-de-ai`) in the evaluator/review prompts drops the `generator/` path segment and 0-hits against the real H3 format `` ### `generator/draft-de-ai.md` ``.

**Verdict: REQUEST_CHANGES — fix L1.** Human response: `code: fix L1`. Scope is L1 only (there are no other findings). review-fix must land the L1/Recommendation-1 prompt-pattern correction.

## Decision 2: Lessons — Approve (no-op)

No lesson recommendations were surfaced by the review. Human response: `lessons: approve`. Nothing to apply — no lesson-index edits.

## Decision 3: Template Catalogue — Approve

- **Recommendation 1 (low):** Approve. Change the catalogue-registration H3 verification pattern in `.context/praxis/templates/evaluator/prompt-markdown-only.md` (and any inheriting task-prompt Phase P.4 step) from the path-segment-dropping form (`rg -c '^### .draft-de-ai'` / `rg -c '^### .<file>'`) to the backtick-aware form that includes the `generator/` path segment (`rg -c '^### .generator/<file>'`), matching the convention `composition-diagram.md` documents at line 21. Optionally cite line 21 as the single source of truth.
- **Recommendation 2 (informational):** No change required; acknowledged. Preserve cg-3-2's inline catalogue-registration decision as the default for composable-template authoring.

Human response: `templates: approve`.

## Routing for review-fix

review-fix RUNS (Decision 1 is REQUEST_CHANGES, and Decision 3 Recommendation 1 is Approve). Its scope:

1. **L1 / Recommendation 1 (same underlying fix):** correct the catalogue-registration grep pattern to the backtick-aware `^### .generator/<file>` form in `.context/praxis/templates/evaluator/prompt-markdown-only.md` and any inheriting Phase P.4 task-prompt surface. Optionally cite `composition-diagram.md` line 21 as the canonical convention.
2. **No code remediation beyond the prompt-pattern edit** — the deliverables themselves are correct; the registration is verified landed.
3. **No lesson-index edits** (Decision 2 no-op).

review-fix must honour this recorded scope rather than re-asking.
