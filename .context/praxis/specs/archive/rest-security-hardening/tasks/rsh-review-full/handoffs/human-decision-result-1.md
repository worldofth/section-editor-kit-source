# Human Decision — rsh-review-full full-spec review

Review verdict presented: **REQUEST_CHANGES** (gated on AVL A3 `Pending`; no Critical/High; two non-blocking Lows).

## Decision 1: Code Findings — REQUEST_CHANGES, "fix all"

Human verdict: **REQUEST_CHANGES**, scope = **fix all** (every severity: M1, L1, L2).

Review-fix must address:
- **M1 (Medium, gating)** — flip `spec.md` AVL row **A3** to terminal: `Current Status: Confirmed`, `Validated When: Phase 6 (rsh-6-1)`, `Validation Method` citing the rsh-6-1 role-matrix save-time-boundary demonstration (stored non-admin `<script>` neutralized on render; no stored-content migration; render pass-through; mirrors `the_content` save-only semantics), `Outcome`: save-time-only sanitization acceptable for v1. This is the gate-lifting fix.
- **L1 (Low)** — add an end-to-end round-trip test that a compound/nested `value_override` survives `setValueAtPath` unmutated after the schema now admits multi-type sanitization (carried from phase-3-review L1).
- **L2 (Low)** — document (docblock/comment) the OFFSET-over-a-mutable-set concurrent-mutation skew on the inert client-driven offset/batch pagination path (carried from phase-3-review L2). Params remain inert for current single-shot callers; note is a correctness/maintenance annotation, not a behavior change.

### Live-regression verification resolution
**Option (b) — WAIVED.** Rationale: the Phase 2 and Phase 6 agent-browser role matrices are the closure-time live pins; the review confirms the hardened surface is byte-unchanged since (zero `.ts`/`.tsx`, no route/callsite regression), and A3's confirming evidence already landed in Phase 6. A fresh live pass is redundant for closure. (Human offered option (a) as an alternative; not requested.)

## Decision 2: Lessons — APPROVE

Approve the new lesson: *"Flip an assumption's AVL row to terminal in the same task that validates it, not at closure."* Weight 3, category process. Review-fix writes `lessons/{id}.md` + appends to `lessons/index.yaml` (increment `total_lessons`).

No weight adjustments, deprecations, or merges.

## Decision 3: Template Catalogue — APPROVE (Rec 1)

Approve Recommendation 1 (medium, single-template): add an AVL terminal-state checkpoint to `templates/review/phase-review.md` (and complementarily `templates/review/full-spec-review.md`): "If this phase is listed as an assumption's `Validated When` target, confirm that row was flipped to a terminal status in `spec.md` within this phase — do not defer the flip to closure."

Recommendation 2 was informational only (already applied this spec, session-016) — no action.

## Routing
REQUEST_CHANGES → **proceed to review-fix** with the scope above (code M1/L1/L2 + lesson-index edit + template-catalogue edit, all in one review-fix step), then documentation. Documentation records the remediated pass, advances `current_phase` to 999, recomputes `next_task` to `rsh-final`.
