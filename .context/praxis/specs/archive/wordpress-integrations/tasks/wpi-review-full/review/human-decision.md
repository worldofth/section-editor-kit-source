# Human Decision — wpi-review-full (Full-Spec Review)

This step pauses the full-spec-review pipeline for human review. The orchestrator presents the review report findings across three sequential decision points; the human must respond to all three before the pipeline proceeds.

This prompt adapts `.context/praxis/templates/review/human-decision.md` for the `wordpress-integrations` closure phase. The three-gate structure is preserved verbatim; Phase 999-specific decision context is inlined per gate to give the human a calibrated sense of what each decision affects at full-spec close.

Working directory: `/data/projects/wp-component-editor/`

Inputs:
- `review_handoff`: `tasks/wpi-review-full/handoffs/review-result.md` (the full-spec review report)
- Canonical report path: `.context/praxis/specs/wordpress-integrations/reviews/full-spec-review.md`

---

## Decision 1: Code Findings

The full-spec review report contains code findings organised by severity (Critical / High / Medium / Low) plus appendix-driven findings layered after Section 3. Review them below.

**Present findings from `reviews/full-spec-review.md`, grouped by severity:**

- **Critical** — [list each Critical finding by ID and one-line summary, or "None"]
- **High** — [list each High finding by ID and one-line summary, or "None"]
- **Medium** — [list each Medium finding by ID and one-line summary, or "None"]
- **Low** — [list each Low finding by ID and one-line summary, or "None"]

**Phase 999-specific decision context for Code Findings:**

- **Cross-phase remediation precedent**: wpi-6-4's correction of wpi-3-1's `wp_kses_post` latent bug establishes a precedent for in-spec cross-phase remediation. The full-spec review may surface findings that explicitly invoke or refine this precedent (e.g., trust-model surface-area recommendations, additional cross-phase remediation candidates discovered during the end-to-end data flow trace). Approving these findings codifies the precedent for future specs; declining them keeps wpi-6-4 a one-off.
- **Dual-write retroactive sweep verdict** (Appendix A): all six phase reviews are expected to be present at `reviews/phase-{N}-review.md`. Any `MISSING` finding from the sweep is High severity and trivially fixable (copy the per-task `handoffs/review-result-1.md`). Address inline.
- **End-to-end data flow trace verdict** (Appendix B): any broken producer/consumer pair surfaced by the trace is a High finding. These typically require small documentation/spec.md fixes (the code works; the docs missed the pair) or surface a genuine integration gap requiring escalation.
- **Closure-Phase Sidebar**: marked **N/A** for this spec. Rationale: `wordpress-integrations` used `agent-browser` against the live docker sites throughout per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4). No synthetic Playwright spec was authored. Live verification already happened at wpi-3-2 (CF7 shortcode rendering), wpi-4-2 (Yoast dual-path), wpi-5-4 (relational fields + stale-nonce), and wpi-6-7 (CF7 functional submission via ShortcodeField). The closure-phase review's job is to confirm those task-level live-verification artefacts (screenshots, generator/evaluator handoffs) are intact, not to re-run a live pass.

### Options (Decision 1)

**APPROVE** — No code issues need fixing at full-spec close. The pipeline continues past the review-fix step for code. Closure proceeds to `wpi-final`.

Use when:
- No Critical or High findings exist.
- Medium/Low findings can be addressed in future work or accepted as documented out-of-scope.
- End-to-end data flow holds; cross-phase consistency is intact; A1–A7 are closed; all dual-write entries are present.

**REQUEST_CHANGES** — Issues need fixing before spec closure. The pipeline continues to the review-fix step for remediation.

Use when:
- High-severity cross-phase inconsistencies, missing dual-write entries, or unresolved carryforward findings exist.
- Most full-spec REQUEST_CHANGES findings are documentation/spec.md edits (inline-eligible) or follow-on-spec recommendations.
- "Fix all" means every severity, every section — including Low findings and lesson + template catalogue recommendations.

**BLOCK** — Fundamental architectural problems undermine the spec's goals. The wpi-review-full task is marked `status: failed` in `tasks/index.yaml`. Human intervention is required before closure can continue.

Use when:
- A critical end-to-end flow is broken at HEAD (e.g., `useContentSearch` deletion incomplete; Yoast bridge unreachable; ShortcodeField leaks into free build).
- The spec's stated acceptance criteria cannot be met against the current code.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale ("end-to-end flow holds; all carryforward items closed").
- `REQUEST_CHANGES` — optionally specifying which findings to address ("fix H1 and the dual-write gap; defer L2 to follow-on spec").
- `BLOCK` — with explanation of what must be resolved ("rg useContentSearch returns 3 hits; relational-field migration is incomplete").

---

## Decision 2: Lessons

The full-spec review report's Section 2 contains lesson recommendations spanning new lessons, weight adjustments, summary rewrites, deprecations, and merge suggestions. These reflect cross-phase patterns visible only from the full-spec view.

**Present lesson recommendations from the review report here:**

- [list each recommendation by ID or short description, or "None"]

**Phase 999-specific decision context for Lessons:**

- The spec already produced one new lesson (`vi-hoisted-for-vi-mock-factory`, Phase 5) and at least two weight bumps (`wp-apifetch-parse-false-rejects` 2→3, `mock-referential-stability` 2→3). The full-spec review may surface additional candidates that became visible only across phases (e.g., a recurring pattern of in-scope cross-phase remediation; a recurring pattern of finite-list-query staleTime mistuning; the agent-browser-as-browser-gate pattern's effectiveness).
- Lesson decisions are metadata edits and always applied inline by review-fix regardless of the code-fix decision in Decision 1.

For each recommendation, respond with:
- **Approve** — apply as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply.

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The full-spec review report's Section 3 contains template catalogue recommendations spanning new patterns, modifications to existing patterns, and deprecations. The full-spec view aggregates customisations across all phases to identify catalogue-level opportunities.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation by ID or short description, or "None"]

**Phase 999-specific decision context for Template Catalogue:**

- The spec already drove 13+ template-catalogue improvements across the six phase reviews. Decision 3 at full-spec close typically surfaces meta-patterns: e.g., a recurring task-creation customisation that should land in the base template, a generator-template variant warranted by the cross-phase task shape, or a composition-diagram routing rule that the spec's task shapes demonstrate.
- Template decisions are prompt edits and always applied inline by review-fix regardless of the code-fix decision in Decision 1.

For each recommendation, respond with:
- **Approve** — apply as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply.

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope to <variant> only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation.
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits inline.
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates inline.

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category.

The documentation step runs after review-fix (or directly after human-decision on APPROVE/BLOCK paths), records the outcome, and computes `next_task` — expected to land on `wpi-final` for the spec-closure handoff.
