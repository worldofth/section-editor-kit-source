# Review — rsh-3-review: Phase 3 (Input bounding & resource limits)

You are conducting a single-phase code review of Phase 3 of the `rest-security-hardening` spec. Phase 3 bounds every request's work so a distributed marketplace install cannot be driven into an unbounded loop or result set: array/list caps (rsh-3-1) and pagination of the two unbatched admin sweeps (rsh-3-2, which carries an A5-tension three-outcome decision).

This prompt **adapts** `.context/praxis/templates/review/phase-review.md` — read that template and follow its methodology, its Context Loading Procedure, its severity scheme (`C{n}`/`H{n}`/`M{n}`/`L{n}`), and its **Output Format verbatim**. The template's three-section spine is non-negotiable and is the structural contract here:

- `## Section 1: Code Findings`
- `## Section 2: Lesson Recommendations`
- `## Section 3: Template Catalogue Recommendations`

with the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) before Section 1, and the `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` at the end. Do not re-author the report shape — the base template owns it. This prompt adds Phase 3's focus areas and one phase-specific appendix.

Spec: `rest-security-hardening`. Spec path: `.context/praxis/specs/rest-security-hardening`. Phase number: `3`. Phase title: Input bounding & resource limits. The phase contains two implementation tasks, `rsh-3-1` (array/list bounds) and `rsh-3-2` (pagination + the A5 three-outcome decision), plus this review.

## Phase 3 focus areas (layer these onto the standard dimensions)

- **Every bound is present AND tested (see the appendix matrix).** The six bounds are: `resolve` `ids[]` max-length cap, `value_override` `validate_callback`, clipboard list `LIMIT`, global-sections list `LIMIT`, `migrations/preview` (content-type) pagination, `apply-all` pagination. A bound that is present but not pinned by a test, or a test that asserts the happy path but never the over-cap/over-batch rejection, is a finding — the acceptance criteria require each bound to be enforced *and* proven.
- **Reject-not-truncate on caps.** The `resolve` `ids[]` cap must **reject** an over-cap array with a 400 (a `\WP_Error` carrying `['status' => 400]`), not silently truncate it. Confirm the contract is reject, and the test asserts 400.
- **`value_override` constraint matches the handler.** Confirm the added `type`/`validate_callback` reflects what `handleMigrationsApply` actually does with the value (not an arbitrary over-tight constraint that would reject a legitimate override), and that `required: false` is unchanged.
- **`LIMIT`s parameterised + ordered.** Both list `LIMIT`s must be passed via `$wpdb->prepare(...)` (not interpolated into the SQL string) and preserve the existing `ORDER BY` so the bound returns the most-recent rows. Confirm each is pinned by a seed-more-than-LIMIT test.
- **The A5-tension three-outcome decision (lesson `three-outcome-diagnostic-framework`, weight 5) — the load-bearing review of rsh-3-2.** Confirm rsh-3-2's generator handoff carries a `## Outcome decision: A/B/C` heading naming exactly one outcome, backed by **live grep evidence** of the React caller shape (`file:line`) — not a plan-derived assumption (lesson `spec-assumption-verification`, weight 3) — with a one-sentence rejection rationale for each of the other two outcomes, and `deviations[0]` recording it as `pre_approved: true, budget_counted: false`. Confirm the implemented fix shape matches the chosen outcome (A: client-facing offset/batch + `next_offset`/`complete`; B: single-request wire contract preserved + internal bounded chunking + inert optional params; C: no code fix, escalated to human). A missing/renamed heading, an assumed (un-verified) caller shape, or a fix that doesn't match the recorded outcome is a High finding.
- **A5 held (no React change).** Confirm `git diff --name-only` across the phase shows **zero** `.ts`/`.tsx` files — unless Outcome C was escalated and a human explicitly approved a React change. A silent React edit is a Critical finding: A5 is a hard spec constraint.
- **Pagination correctness — no skip, no double-process.** Confirm the chunk/page scheme covers every targeted post exactly once via a deterministic `ORDER BY`, and that `apply-all` still writes each post correctly (rsh-2-2's `writePostData` sanitize behaviour untouched — the loop is bounded, the write is not altered). A scheme that can skip or re-apply rows is a Critical finding (data-integrity on a write path).
- **`mysql-temporary-table-reopen` non-regression (lesson, weight 2).** Confirm no new/modified query aliases the same `wpdb` table twice in one statement (UNION / self-JOIN / correlated subquery / same-statement `COUNT(*)`-plus-data). A total count alongside bounded rows must be a separate prepared statement. The tests passing under the TEMPORARY-wrapped harness is corroborating evidence; a reopen error surfaces as a red test.
- **`premium-suite-default-test` (weight 2) + `test-failures-never-out-of-scope` (weight 5).** Confirm `make test` ran BOTH suites and the named bound/pagination tests were actually discovered (not merely an aggregate `OK`). No baseline-red pass-through.
- **No scope bleed between the two tasks.** rsh-3-1 owns the caps/LIMITs; rsh-3-2 owns pagination. Neither should have changed a `permission_callback` (Phase 1) or the rsh-2-2 sanitize wiring.

## Assumption Validation Log

Phase 3 directly exercises **A5** (no React/TypeScript changes) through rsh-3-2's outcome decision. Per the template's Analysis Dimensions: if the phase's evidence bears on an assumption but its AVL row in `spec.md` is stale, that is a Medium finding (the fix is a small `spec.md` edit). Confirm rsh-3-2's documentation reinforced A5 (Outcome A/B, zero `.ts`/`.tsx`) or, if Outcome C surfaced, recorded the A5 challenge as pending a human decision rather than silently flipping it. Phase 3 does not own A1/A2/A3/A4/A6 — do not expect changes to those rows.

## Phase-specific appendix (after Section 3, before the Recommendation)

Under a single `## Phase 3-Specific Analyses` header, include ONE appendix with TWO tables. These are layered onto the spine — do NOT promote them to top-level sections competing with Sections 1–3.

### Input-Bounding Coverage Matrix

One row per bound, making the phase's central claim (every request is bounded) auditable at a glance:

| Bound | Owner task | Mechanism | Cap value | Pinning test | Verdict |
|---|---|---|---|---|---|

Rows: `resolve ids[]` cap; `value_override` validate; clipboard list `LIMIT`; global-sections list `LIMIT`; `migrations/preview` (content-type) pagination; `apply-all` pagination. For each, cite the mechanism (validate_callback / prepared LIMIT / offset-batch or internal-chunk), the chosen cap/batch value (read from the generator handoffs), and the exact PHPUnit method that pins it. Any bound with no pinning test, or an un-parameterised LIMIT, or a cap enforced by truncation instead of rejection, is a finding recorded here and in Section 1.

### A5-Tension Outcome Note

State which of Outcome A / B / C rsh-3-2 selected, quote the grep evidence for the caller shape (or cite where the handoff records it), and confirm: (a) the fix shape matches the chosen outcome; (b) A5 held (zero `.ts`/`.tsx`) or Outcome C was escalated with a human decision; (c) the dual-recording convention was honoured (`## Outcome decision` heading present + `deviations[0]` with `pre_approved: true, budget_counted: false`). This is where the "how was the work bounded without breaking A5" decision is made auditable for future maintainers. An outcome recorded in only one of the two places, or a fix that contradicts the recorded outcome, is a finding.

**Acceptance-criteria wording reconciliation.** The spec Acceptance Criteria say `migrations/preview` and `apply-all` "paginate". If Outcome B was selected, the wire contract does NOT expose client pagination — it bounds work via internal chunking. Confirm the true criterion (per-request work is bounded) is met and that rsh-3-2's documentation recorded this reconciliation. Do NOT treat an Outcome-B internal-chunk implementation as a criterion miss on the strength of the literal "paginate" word — a bounded-per-request implementation satisfies the acceptance intent. Only a genuinely unbounded per-request sweep is a finding.

## Output

Save the report to `.context/praxis/specs/rest-security-hardening/reviews/phase-3-review.md` (or `phase-3-re-review.md` if a prior report exists — this is then a re-review; scope the diff to remediation commits per the template). Populate all three spine sections (Section 2 and Section 3 keep their required sub-headers even when the outcome is "no new lessons recommended" / "no template changes recommended"). End with the `## Recommendation` decision.
