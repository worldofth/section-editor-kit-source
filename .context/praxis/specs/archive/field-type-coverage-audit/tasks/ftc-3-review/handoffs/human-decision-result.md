# Human Decision Result — ftc-3-review

Recorded verbatim from the human's response in the orchestrator conversation thread.

## Decision 1: Code Findings

**Verdict: SKIP (no code remediation)**

User said: "code: skip"

Interpretation: No code remediation requested. The two Low-severity findings (L1 stale "23 YAMLs" count in prompt, L2 row-6 sweep-pattern false-negative) are both prompt-side process observations already self-reported by the generator/evaluator; no code defect landed. No `REQUEST_CHANGES`, no `BLOCK`. Phase 3 is APPROVED for code.

## Decision 2: Lessons

**Verdict: APPROVE all lesson recommendations**

User said: "lessons approve"

Recommendations from review report Section 2 / Suggested Actions:

- **L1 (lesson)**: Promote `schema-generation-invariant` from weight 1 → weight 2. Rationale: second independent successful application across distinct schema-pipeline tasks (origin cef-5-2 iter-1; first re-application ftc-3-1). Reviewer noted soft-reading basis: lesson has been demonstrably load-bearing for two independent schema-pipeline extensions; leaving at weight 1 risks under-prescribing on future schema-touching tasks.

Verdict: **Approve** — apply as written. Promote `schema-generation-invariant` weight 1 → 2 in `.context/praxis/lessons/index.yaml`. Update the lesson's detail file at `.context/praxis/lessons/schema-generation-invariant.md` to reflect the new weight + the ftc-3-1 successful application.

## Decision 3: Template Catalogue

**Verdict: APPROVE all template recommendations**

User said: "templates approve"

Recommendations from review report Section 3 / Specific Recommendations:

- **T1**: Add a "Schema-pipeline checklist" note to `generator/general.md` (or a new `generator/schema-pipeline-extension.md` if recurrence justifies — defer the new-variant decision unless recurrence hits; for now, add the note to `generator/general.md`) enumerating the six gating files for schema-pipeline-extension tasks: `generate-schema.js`, `check-schema-freshness.js`, `lint-config-core.js`, `lint-config.js`, `package.json`, `post-process-schema.js`. Evidence: ftc-3-1's post-process-schema.js discovery cost one extra pipeline iteration. Priority: low.

  Verdict: **Approve** — apply as written.

- **T2**: Add a one-line sweep-pattern guidance note to `evaluator/prompt.md` Phase X sweep block: "For identifiers that appear in both code (quoted in source) and prose (unquoted in user-facing strings), use the unquoted-form pattern, with fallback Read confirmation. Align expected-hits annotations to the sweep pattern's actual matching shape." Evidence: ftc-3-1 evaluator row-6 false-negative (L2). Priority: low.

  Verdict: **Approve** — apply as written.

- **T3**: For `create-tasks` / `create-spec` skills, prefer non-numeric phrases ("all existing field-type YAMLs in `<directory>`") OR perform a live-read at prompt-authoring time for any file-count reference. Evidence: ftc-3-1 prompt cited "23 existing field-type YAMLs"; actual was 37. Priority: low.

  Verdict: **Approve** — apply as written.

## Routing for Review-Fix Step

- **Code**: nothing to fix (Decision 1 SKIP).
- **Lessons**: apply L1 promotion (weight 1 → 2 for `schema-generation-invariant` + detail-file update).
- **Templates**: apply T1 + T2 + T3.

The review-fix step receives this handoff and is scoped to lessons + templates only. No source-code edits are in scope.
