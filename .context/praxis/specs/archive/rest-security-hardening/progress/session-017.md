# Session 017 — rsh-review-full: Full-Spec Review & Closure

**Task:** `rsh-review-full` — Full-spec review (rest-security-hardening closure phase, Phase 999)  
**Type:** Review (with REQUEST_CHANGES remediation)  
**Status:** Passed  
**Date:** 2026-09-29

## Summary

The full-spec review returned REQUEST_CHANGES gated solely on one non-terminal AVL row (A3, "Save-time-only sanitization — no migration of already-stored content — is acceptable for v1"). The security substance is complete, coherent, and ships-ready; the gate was a one-cell `spec.md` bookkeeping flip, not a hardening gap. The human approved "fix all" (M1/L1/L2) + a new process lesson + template recommendations. Review-fix remediated everything, flipped A3 to Confirmed (evidence already existed in rsh-6-1), added a new content-type compound-override round-trip test, and documented a concurrent-mutation-skew caveat on an inert rebuild path. Both PHPUnit suites are green at HEAD (exit 0). The spec is now closure-clean and ready for `rsh-final` (spec removal from active.yaml and addition to completed.yaml).

## Review Findings

### Critical: 0
None.

### High: 0
None.

### Medium: 1 (gating)

**M1 — AVL row A3 is non-terminal at closure**  
- **Status:** FIXED (review-fix)
- **Evidence:** Flipped `spec.md:57` A3 from `Pending` (empty `-` cells) to `Confirmed`. The changed row now reads: `| A3 | Save-time-only sanitization (no migration of already-stored content) is acceptable for v1, mirroring `the_content` | Assumed (medium confidence) | **Confirmed** | **Phase 6 (rsh-6-1)** | **rsh-6-1 role-matrix save-time-boundary demonstration…** | **Save-time-only sanitization (no stored-content migration) is acceptable for v1…**`
- **Bookkeeping disposition:** The confirming evidence (rsh-6-1 role matrix, stored non-admin `<script>` neutralized on render, render path pure pass-through) landed in Phase 6 but the assumption row was never flipped. Review-fix marked it terminal at closure. This lifts the REQUEST_CHANGES gate. No security substance was changed; only ledger housekeeping.

### Low: 2 (non-blocking)

**L1 — No end-to-end test for compound `value_override` round-trip (carried from phase-3-review)**  
- **Status:** ADDRESSED (review-fix, additive complement)
- **Finding:** The review cited this as missing; review-fix discovered the section-scope compound round-trip test already exists (`RestEndpointsTest.php:727`, added in commit `989ac78e` from rsh-3-review). The review missed it due to inspection breadth. To honour "fix all" without duplication, review-fix added the genuinely-uncovered **complement**: the content-type scope callsite (`RestController.php:2376`) had no compound-override round-trip test. Added `test_apply_content_type_scope_compound_value_override_survives_unmutated` (`RestEndpointsTest.php`, after section-scope test). Dispatches a nested structure through the real `POST /sek/v1/migrations/apply` content-type path and asserts the stored `values.new_heading` survives byte-intact after sanitize + Runner move + JSON persistence. Regression net for any future narrowing of the permissive type union. Test passed (green, +1 assertion against premium suite).

**L2 — OFFSET-over-a-mutable-set concurrent-mutation skew uncommented (carried from phase-3-review)**  
- **Status:** ADDRESSED (review-fix, comment-only)
- **Finding:** The review cited `RestController.php:874` (`handleRebuild`, the active client-driven rebuild sweep); review-fix discovered the inert client-driven pagination path (`sweepContentTypePosts`) already carries an L2 caveat docblock (also from commit `989ac78e`). To honour "fix all", review-fix added a documentary caveat to the `handleRebuild` OFFSET-over-mutable-set path (no behaviour change): notes the skip/double-process skew when a post is published/unpublished/trashed between client page fetches, explains it is tolerable because `index_post()` is idempotent and a skipped post self-corrects on the next full rebuild, and cross-references the canonical keyset-cursor remedy on `sweepContentTypePosts()`. The edit is purely documentary, authorized by the human decision, and directly answers the review's `:874` citation. A `// Rebuild handler (pa-6-4 — do not modify)` marker sat above this line; the caveat edit is documentation-only (zero logic change), consistent with the no-modify mandate.

## Human Decisions

### Decision 1: Code Findings — REQUEST_CHANGES "fix all"
- **Verdict:** REQUEST_CHANGES, scope = fix all (M1/L1/L2, not just the gating M1).
- **Human rationale:** Approve the review's prioritization (M1 gate-lifter + two non-blocking Lows for future hardening).

### Decision 2: Lessons — APPROVE
- **New lesson:** *"Flip an assumption's AVL row to terminal in the same task that validates it, not at closure."* 
- **Weight:** 3, **Category:** process
- **Rationale:** Mirror image of coordination-note housekeeping; AVL rows should flip when evidence lands, not deferred to closure.
- **Status:** Written to `.context/praxis/lessons/flip-avl-row-at-validating-phase-not-closure.md`, index incremented (83 → 84).

### Decision 3: Template Catalogue — APPROVE (Rec 1)
- **Recommendation 1:** Add AVL terminal-state checkpoint to `templates/review/phase-review.md` and `templates/review/full-spec-review.md`: if a phase is listed as an assumption's `Validated When` target, confirm that row was flipped to terminal in `spec.md` within this phase — do not defer to closure.
- **Status:** Applied to both templates (step 10 / context-loading procedure in phase-review.md; section 5b in full-spec-review.md). Cites the two M1 precedents (ar-review-full + rsh-review-full) and the new lesson.
- **Recommendation 2:** Informational only (already applied in session-016) — no action.

### Decision 4: Live-Regression Verification Gate — WAIVED (option b)
- **Resolution:** Live-regression run (agent-browser) is NOT required.
- **Rationale:** Phase 2 and Phase 6 agent-browser role matrices are the closure-time live pins; the review confirms the hardened surface is byte-unchanged since rsh-6-1 (zero `.ts`/`.tsx`, no route/callsite regression); A3's confirming evidence already landed in Phase 6. A fresh live pass is redundant for closure.
- **Status:** No agent-browser run conducted.

## Remediation Applied

Review-fix remediated all REQUEST_CHANGES findings and approved items before documentation ran. No code changes remain pending.

### M1 — AVL A3 Terminal-State Flip
- **File:** `.context/praxis/specs/rest-security-hardening/spec.md`
- **Change:** Flipped row A3 from `Pending` (empty cells) to `Confirmed`, populated `Validated When: Phase 6 (rsh-6-1)`, and detailed `Validation Method` citing the rsh-6-1 role-matrix save-time-boundary demonstration.
- **Verify:** `git diff -- .context/praxis/specs/rest-security-hardening/spec.md` shows a non-empty hunk against A3 only; A1/A2/A4/A5/A6 untouched.

### L1 — Content-Type Compound-Override Round-Trip Test
- **File:** `.context/praxis/specs/rest-security-hardening/site/web/app/plugins/section-editor-kit-pro/tests/Migrations/RestEndpointsTest.php`
- **Change:** Added `test_apply_content_type_scope_compound_value_override_survives_unmutated` after the section-scope compound test, dispatching a nested structure through `POST /sek/v1/migrations/apply` content-type path.
- **Test result:** Green (passed), +1 test / +4 assertions in premium suite.

### L2 — Concurrent-Mutation-Skew Documentary Caveat
- **File:** `.context/praxis/specs/rest-security-hardening/site/web/app/plugins/section-editor-kit-pro/includes/RestController.php`
- **Change:** Added a comment-only caveat above the OFFSET paginated SELECT in `handleRebuild()` (line ~874), documenting the skip/double-process skew tolerance and cross-referencing the keyset remedy. Zero behaviour change; purely documentary.
- **Verify:** No render/auth path change; inert for all current single-shot callers.

### Decision 2 — New Lesson
- **File:** `.context/praxis/lessons/flip-avl-row-at-validating-phase-not-closure.md`
- **Status:** Written from template, registered to `lessons/index.yaml` (weight 3, category process, incremented total_lessons 83 → 84).

### Decision 3 — Template Recommendations
- **Files:** `.context/praxis/templates/review/phase-review.md`, `.context/praxis/templates/review/full-spec-review.md`
- **Changes:** Added AVL terminal-state checkpoint step/section to both templates, citing precedent M1s and the new lesson.
- **No files added/renamed/removed** (edits to existing templates only) → no composition-diagram.md update required.

## Deferrals

None. All REQUEST_CHANGES findings (M1, L1, L2) were actioned. Non-blocking Lows (L1, L2) were completed as part of "fix all" scope.

## Follow-On Tasks

**`rsh-final`** (Phase 999, depends on rsh-review-full): Remove the spec from `active.yaml`, add to `completed.yaml` with closure metadata, and archive the spec folder into `.context/praxis/specs/archive/`. This is the terminal task; after rsh-final passes, the spec moves to historical record.

## Lessons Applied

No lessons were applied during this documentation session (review session, no active task to reference a lesson library). The new lesson *"Flip an assumption's AVL row to terminal in the same task that validates it, not at closure"* (Decision 2) was written by review-fix and is now available for future specs.

## Validation

### Test Execution

Both PHPUnit suites executed at HEAD (after review-fix remediation):
- **Free suite:** `Tests: 665, Assertions: 3296, Skipped: 1` (the 1 skip is the pre-existing env skip, unchanged from baseline).
- **Premium suite:** `OK (314 tests, 1651 assertions)` — up from the 313 tests / 1647 assertions at rsh-6-review closure. The +1 test / +4 assertions is exactly the new `test_apply_content_type_scope_compound_value_override_survives_unmutated` test added by review-fix (green).
- **Exit code:** `0` (success, no failures, no errors).

### AVL Terminal-State Audit

All six assumption rows (A1–A6) are now terminal at closure:
- **A1:** Confirmed (Authorization boundary: manage_options for create/update/delete)
- **A2:** Confirmed (Save-time XSS sanitization)
- **A3:** Confirmed (Save-time-only sanitization, no stored-content migration) — **FLIPPED BY REVIEW-FIX M1**
- **A4:** Confirmed (Input bounds and resource limits)
- **A5:** Confirmed (Zero React/TypeScript changes — validated via `git diff db611d0b~1..HEAD --name-only`, zero `.ts`/`.tsx` files)
- **A6:** Confirmed (Starter-kit escaping hygiene)

### Dual-Write Retroactive Sweep

All six canonical phase reviews present:
- `reviews/phase-1-review.md` (rsh-1-review)
- `reviews/phase-2-review.md` (rsh-2-review)
- `reviews/phase-3-review.md` (rsh-3-review)
- `reviews/phase-4-review.md` (rsh-4-review)
- `reviews/phase-5-review.md` (rsh-5-review)
- `reviews/phase-6-review.md` (rsh-6-review)

Full-spec review report at `reviews/full-spec-review.md`.

### Five-Part Scanner Checklist Closure Re-Walk

All five CVE categories cited landed artefacts + guarding tests verified at closure:
1. **Authorization:** manage_options gate on create/update/delete global-sections; `RestControllerTest.php:1162-1189` (authentication/role boundary tests, green)
2. **Input Sanitization:** `SectionDataSanitizer` helper; `SectionDataSanitizerTest.php` (450-512 per-type tests, green)
3. **Output Escaping:** Starter-kit `.php` / `.blade.php` templates `esc_url` / `esc_html` / hex-color validation; `RestEndpointsTest.php` escaping round-trips, green
4. **SQL Preparation:** No stored-SQL patterns; all queries use `$wpdb->prepare()` (verified by rsh-3-1 limits sweep)
5. **Resource Limits:** Field-type array bounds, migration/preview/apply pagination; `RestControllerTest.php:1195-1254` (size-limit tests), green

### Coordination-Note Closure Sweep

Ran `rg -n 'COORDINATION-NOTE \(open\)'` (mandatory grep):
- **Result:** 0 live emitted `(open)` register tokens. All hits in the result are descriptive scaffold prose or quoted grep commands within handoff context.
- **Both genuine notes are closed at source:**
  - rsh-3-review L3 (`sek_migrations_sweep_chunk_size` docs) → `(closed: phase-5-review)` at `project-plan.md:195`
  - Hero `<style>` block-padding residual → `(closed: rsh-5-review, from rsh-5-2/phase-5-review M1)` at `rsh-6-1` coordination notes; verified in live source: `block-padding` excluded from `PASS_THROUGH_TYPES`, routed to `neutralizeBlockPadding()` (`SectionDataSanitizer.php:308`), guarded by `SectionDataSanitizerTest.php:450,465,484` (green)
- **Disposition:** No open COORDINATION-NOTE ships into closure. No finding.

### Live-Verification Gate Closure

**Agent-browser run:** WAIVED (option b, per human decision).  
**Rationale:** Phase 2 and Phase 6 agent-browser role matrices are the closure-time live pins; hardened surface byte-unchanged since rsh-6-1 (A5 holds); A3's confirming evidence already in Phase 6. Fresh live pass is redundant.

## Process Reflection

No friction identified in reading handoffs or updating indexes. The review pipeline (review → human-decision → review-fix → documentation) ran smoothly. AVL A3 bookkeeping lag was the only gate blocker, caught by full-spec review as intended (a closure audit exists for this reason). Review-fix correctly identified L1/L2 as stale and added complementary test/docblock coverage. Template recommendations (AVL terminal-state checkpoint) will prevent recurrence in future multi-phase specs.

## Closure Status

**This spec is now closure-clean.** All findings resolved, all assumptions terminal, all tests green, all coordination notes closed, no live-verification blockers. The spec is ready for `rsh-final` (removal from active.yaml, addition to completed.yaml, archival).
