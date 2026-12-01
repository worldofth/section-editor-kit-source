# Task Creation Result — rsh-5-review

## Task overview

- **ID**: rsh-5-review
- **Title**: Phase 5 review — CSRF audit, DoS docs & escaping hygiene
- **Phase**: 5 (CSRF audit, DoS-responsibility docs & starter-kit escaping hygiene)
- **What it accomplishes**: The Phase 5 boundary review. Verifies rsh-5-1 (CSRF confirmation evidence table + readme DoS-responsibility docs) and rsh-5-2 (starter-kit escaping sweep across three themes / two dialects) against the spec's requirements, drives the three-gate human decision, routes remediation if needed, and — on approval — advances `current_phase` to 5 and points `next_task` at rsh-6-1. Depends on rsh-5-1 + rsh-5-2.

## Template catalogue patterns referenced

- **Base**: `templates/base/review-pipeline.yaml` (review → human-decision → review-fix [optional] → documentation).
- **Review**: `templates/review/phase-review.md`, **adapted** for a two-implementation-task phase. The three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) is preserved verbatim with the four pre-spine headers and the closing Recommendation; Phase 5's focus areas layer on top, and one phase-specific appendix (`## Phase 5-Specific Analyses`) sits after Section 3.
- **Human-decision**: `templates/review/human-decision.md`, three-gate structure intact; placeholders adapted to Phase 5's acceptance evidence (CSRF coverage table + escaping-sweep audit).
- **Review-fix**: `templates/review/review-fix.md`, minimal adaptation (template already generic); honours the human-decision handoff's recorded scope; Phase-5 likely-fix shapes enumerated.
- **Documentation**: `templates/documentation/review.md` (review-task context contract).

## Review prompt structural integrity

The base template's three-section spine is preserved verbatim (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`). Phase 5's phase-specific analyses are layered as ONE appendix after Section 3 and before the Recommendation, under a single `## Phase 5-Specific Analyses` header — following the Phase-4 worked-example appendix pattern the base template points at. The appendix carries two matrices (CSRF/Nonce Coverage Table, Escaping-Sweep Reconciliation Audit) plus a one-line readme filter-doc closure check; none of these compete with or replace the three spine sections. Section 2 and Section 3 keep their sub-headers even when the outcome is "no new lessons"/"no template changes". The prompt does not re-state the base template's severity scheme, finding numbering, or recommendation values — it adds only Phase 5's focus areas.

## Phase-specific dimensions and their consequences

- **CSRF confirmation completeness (rsh-5-1)**: the review re-runs the inventory-independent handler enumeration and confirms the un-planned GET-nonce delete-config action appears — an inventory-anchored sweep that only re-lists the plan's four handlers is a completeness finding. Consequence if missed: a genuinely un-nonced state-changing handler could ship unnoticed.
- **Readme filter-doc accuracy (rsh-5-1)**: confirms the exact `sek_migrations_sweep_chunk_size` name + `[1,200]` clamp + default `100`, closing rsh-3-review L3. Consequence if wrong: the coordination note stays effectively open and operators get a wrong tuning knob.
- **Escaping-sweep completeness across both dialects (rsh-5-2)**: confirms the starterkit-classic PHP tree was reconciled (the plan enumerated only Blade) and the `esc_html`-in-href anti-pattern corrected. Consequence if missed: a whole shippable theme ships with the `javascript:`-in-href gap the sweep was meant to close.
- **wpi-6-4 guard (rsh-5-2)**: confirms no `sek_text` sink was kses'd. Consequence if missed: CF7 and all shortcodes break in the shipped themes — correctness-first, possibly Critical/BLOCK.

## Validations rationale

- **`[]`** — a review task runs no mechanical validation itself; it audits the two implementation tasks' already-validated diffs and the recorded `make test`/agent-browser results. Matches every prior `-review` task in this spec (rsh-1-review … rsh-4-review).

## Assumption Validation Log focus

Phase 5 is where A3 (save-time-only sanitization acceptable for v1) bears on evidence via rsh-5-2's escaping-hygiene backstop framing and browser spot-check. The review confirms rsh-5-2's documentation either refined A3 (if evidence bore on it) or correctly left it Pending for Phase 6 — a stale-vs-premature A3 handling is at most a Medium finding (the backstop framing is cheap regardless). Phase 5 does not own A1/A2/A4/A5/A6.

## Models

review = opus, human-decision = (no model; runs in the orchestrator's main conversation thread for live human dialogue), review-fix = opus, documentation = haiku. Mirrors rsh-1-review/rsh-2-review/rsh-3-review/rsh-4-review and matches the task's `default_model: opus`.

## Predecessor deviations

The review consumes rsh-5-1's and rsh-5-2's generator/evaluator handoffs at runtime (handoffs: all) rather than baking their outputs into this prompt — so it works against what those tasks actually produced. The known plan-vs-reality findings this review should expect to see reconciled (not flag as generator defects): rsh-5-1's discovery of the fifth un-planned admin handler, and rsh-5-2's discovery of the un-enumerated starterkit-classic PHP tree + the `esc_html`-in-href anti-pattern. The review's job is to confirm those were reconciled completely, not to re-discover them.

## Concerns and risks

- **Phase boundary bookkeeping.** This review passing advances `current_phase` to 5 and must recompute `next_task` to rsh-6-1 (whose five dependencies are all passed once this closes). The documentation prompt names the exact selection so the haiku documentation agent does not mis-derive it.
- **Two tasks, one review.** The appendix's two matrices keep each task's acceptance evidence distinct so a finding against one task's sweep is not lost in the other's. The human-decision gate surfaces both matrices prominently.
- **Correctness-first findings are pre-named.** The review-fix prompt flags the wpi-6-4 sink re-introduction, an un-nonced handler, and a silent A5 React edit as the correctness-first/BLOCK-eligible shapes so remediation does not treat them as cosmetic.
