# Human Decision — Phase 3: Expressive-budget layer

Recorded by the orchestrator directly from the main-thread transcript.

## Decision 1: Code Findings — REQUEST_CHANGES (scoped to L1)

The human scoped the fix to **L1 only**:

> code: fix L1

- **Critical / High / Medium:** none
- **Low — L1:** Normalise the `diagrams:` entries for qfb-3-2 and qfb-3-3 in `tasks/index.yaml`. They list `architecture/frontend-framework-flow.md`, which resolves to the shared `.context/praxis/diagrams/architecture/` root, not the spec-local `architecture/` directory (which contains only `frontend-quality-floor-flow.md`). Fix per the reviewer's option: either colocate/symlink the shared diagram into the spec-local `architecture/` dir, or document that `diagrams:` entries resolve against the shared `.context/praxis/diagrams/` root. Not dangling; nil impact this phase.

Appendix A (five-axis reality-test A2/A3/A5) and Appendix B (four-source parity) both PASSED and were surfaced to the human before the decision.

**Route:** review-fix step runs to address L1, then documentation records the pass (REQUEST_CHANGES after successful fix → `passed`).

## Decision 2: Lessons — Approve (none)

No lesson recommendations were made. The human approved proceeding with none.

> lessons: approve

Nothing for review-fix to apply to the lessons index.

## Decision 3: Template Catalogue — Approve (all three)

The human approved all three low-priority template recommendations for review-fix to apply inline:

> templates: approve

- **Recommendation 1** — `templates/generator/skill-implementation.md`: add per-quote fidelity markers (exact byte-for-byte vs. paraphrased) to the `canonical-sources.md` static-context guidance.
- **Recommendation 2** — `templates/evaluator/prompt-markdown-only.md`: state that axis/identifier parity greps are presence checks (≥1 hit), not exact-count, when the identifier is also common prose vocabulary (`motion`, `delight`).
- **Recommendation 3** — `templates/evaluator/generative-artefact-pipeline-verification.md`: note that `normalizeDesignSystem` takes a `{ frontmatter, sourcePath, ... }` wrapper object (not raw parsed frontmatter) and the wrong call shape fails silently.

## Routing summary for review-fix

Single review-fix step addresses: **L1** (code) + **Template Recs 1–3** (catalogue). No lesson-index edits. On successful fix, documentation records `task_status_intent: passed`.
