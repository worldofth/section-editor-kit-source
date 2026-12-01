# Human Decision: audit-4-review

This step pauses Phase 4's review pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

This script **adapts** `.context/praxis/templates/review/human-decision.md`. Only the introductory framing is phase-specific; the three sequential decision gates are preserved verbatim from the template.

## Phase 4 Context

The review for `audit-route` Phase 4 (Finder Wave + Verifier Pass) is complete. Phase 4 produced the audit-route's finder-and-verifier orchestration prose: the Phase 3 finder-wave procedure (audit-4-1) and the Phase 4 verifier-pass procedure plus a single-area finder + verifier reality-test validating Assumptions A1 (verifier precision), A2 (deterministic-pre-filter signal-to-noise), A10 (per-area-per-category dispatch parallelisation).

The review report at `.context/praxis/specs/audit-route/reviews/phase-4-review.md` covers six phase-specific dimensions: Phase 3 procedure correctness; Phase 4 procedure correctness; cross-source-schema-parity across the combined ~21 identifier surface; handoff-runtime-read application audit (audit-4-1 against single predecessor; audit-4-2 against two predecessors); reality-test outcome assessment (finder + verifier handoff pairs exist; verifier output schema-compliant; A1/A2/A10 verdicts grounded; spec.md row Edits correct; in-scope fixes targeted); Phase 4 review's assumption-validation feedback loop (forward-looking refinements to spec assumption text or new assumptions).

Read the review report in full before responding to the three decision gates below.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from the review report's Section 1 § Critical, or "None"]
- **High** — [list high-severity findings from Section 1 § High, or "None"]
- **Medium** — [list medium-severity findings from Section 1 § Medium, or "None"]
- **Low** — [list low-severity findings from Section 1 § Low, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline skips the review-fix step and continues to documentation.

Use when:
- No critical or high-severity findings exist
- All findings are minor and acceptable to address in future work
- The overall route-shell quality meets your standards (Phase 3 + Phase 4 procedures complete; reality-test artefacts present and schema-compliant; A1/A2/A10 verdicts grounded; spec rows updated)

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for remediation.

Use when:
- High-severity findings exist (e.g., cross-source-schema-parity drift between SKILL.md and audit-pipeline.yaml step IDs; verifier-handoff-path drift; three-verdict naming inconsistencies; contradicted-status leaking into verifier findings list; A1/A2/A10 spec row Edits inconsistent with generator handoff verdicts; finder/verifier handoff count mismatch in reality-test)
- Pattern inconsistencies need correction before Phase 5 (audit-5-*) consumes the SKILL (Phase 5 will edit Phase 5+ section stubs and consume the verifier-output schema; consistent conventions matter)
- The review surfaced issues that would compound when Phase 5 begins authoring the synthesis layers

Note: "Fix all" means every severity level — high, medium, AND low. Do not skip low-severity findings unless you explicitly scope which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed`. Human intervention is required.

Use when:
- A1 (verifier precision) is Invalidated and the verifier role is fundamentally not improving precision — Phase 5 cannot proceed without spec-level revision
- The reality-test surfaced that the per-area-per-category dispatch (A10) is unworkable at scale and a fundamentally different dispatch shape is required
- The verifier output schema is broken in a way that downstream synthesis cannot consume

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H3, and the A2 row in spec.md")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report's Section 2 may contain lesson recommendations: new lessons, weight adjustments, summary rewrites, deprecations, or merges. Given Phase 4's exercise of three already-fundamental lessons (`handoff-runtime-read`, `cross-source-schema-parity`, `test-failures-never-out-of-scope` — all weight 5), expect Section 2 to likely propose:

- Re-confirmation of the three prescribed lessons (no weight adjustments warranted unless Phase 4 surfaced a meaningfully new application pattern)
- Possible promotion of deferred Phase 3 candidates now that Phase 4 confirms recurrence:
  - `reality-test-as-acceptance-criterion` — audit-3-3 and audit-4-2 both ran reality-tests; the pattern has two confirmed applications. Phase 4 review may surface this as a third occurrence (the audit-4-2 reality-test's discipline is canonical) and warrant promotion.
  - `four-static-context-file-pattern` — audit-3-3 and audit-4-2 both used four static-context files (predecessor-briefing + canonical-sources + cross-source-parity-table + reality-test-protocol). Two applications. Phase 4 may surface this as the canonical pattern for reality-test-bearing tasks and warrant promotion with the conditional "when a task includes a reality-test" guidance.
  - `applicability-constraint-as-parity-discipline` — Phase 3 surfaced this via the dependency-direction + TS-only-in-PHP-areas violations. Phase 4 doesn't directly exercise applicability constraints (no recon plan re-authoring), so this candidate may stay deferred.
- Possible new lesson candidate: `multi-row-A-update-as-load-bearing` — audit-4-2's documentation step Edits three A-rows (A1, A2, A10) instead of one. The discipline of per-row Outcome-column guidance + verdict-grounded-in-handoff-evidence may warrant codification.
- Possible new lesson candidate: `reality-test-discipline-split` — audit-3-3 and audit-4-2's reality-test protocol distinguishes generator role from executor role. The split is what preserves the orchestrator-never-reads-content discipline in prose even while the generator observes outputs to ground assumption verdicts. Two applications; may warrant codification.

**Present lesson recommendations from the review report here:**

- [list each recommendation from Section 2 § Suggested Actions, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

Reply with one decision per recommendation:

```
- Recommendation 1: Approve
- Recommendation 2: Modify [your modifications]
- Recommendation 3: Skip
- ...
```

If Section 2 is empty (no recommendations), reply with: `No Section 2 recommendations to decide.`

---

## Decision 3: Template Catalogue

The review report's Section 3 may contain template catalogue recommendations: new templates, modifications to existing templates, deprecations, or new selection guidance. Given Phase 4's template usage (`coding/skill-implementation.md`, `evaluator/prompt-markdown-only.md` with Phase R, `documentation/standard.md` for audit-4-1 and `documentation/deviation.md` for audit-4-2, review-pipeline shape for audit-4-review), expect Section 3 to likely propose:

- **`cross-source-parity-table.md` template precedent** — now used in audit-3-3, audit-4-1, audit-4-2 (three usages). Crosses the catalogue-promotion threshold (3+). Section 3 may propose codifying this as a reusable static-context template under `templates/generator/cross-source-parity-table.md` or as a sibling document under `templates/process/`.
- **`reality-test-protocol.md` template precedent** — used in audit-3-3 and audit-4-2 (two usages). Section 3 may propose promotion with conditional discipline-split language ("when a generator task includes a reality-test against the SKILL it authors").
- **Phase R (Reality-Test Verification) evaluator phase** — Phase 3 review's S3-2 promoted this to a first-class optional phase. Phase 4 review may confirm the promotion succeeded (audit-4-2 used it cleanly) or surface refinements.
- **`audit-pipeline.yaml` first-class promotion** — Phase 4 implementation continued to validate the shape; Section 3 may propose composition-diagram.md documents the pipeline type for future audit-related tasks.
- **`templates/review/phase-review.md` Phase N-Specific Analyses appendix pattern** — Phase 1/2/3/4 reviews have all used the appendix-after-Section-3 pattern. Phase 4 review may surface this as canonical and propose codifying it in the base template.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation from Section 3 § Suggested Actions, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

Reply with one decision per recommendation, same shape as Decision 2.

If Section 3 is empty, reply with: `No Section 3 recommendations to decide.`

---

## Overall Output

After all three decisions are recorded, the orchestrator writes the combined decision to `handoffs/human-decision-result.md`. The review-fix step runs ONLY if Decision 1 = REQUEST_CHANGES; the documentation step runs regardless.
