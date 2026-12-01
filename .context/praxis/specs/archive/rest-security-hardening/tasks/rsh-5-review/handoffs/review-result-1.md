# Review Result — rsh-5-review (Phase 5: CSRF audit, DoS-responsibility docs & starter-kit escaping hygiene)

## Outcome

**Recommendation: APPROVE.**

This was a first review (no prior `phase-5-review.md` existed). Full report written to `.context/praxis/specs/rest-security-hardening/reviews/phase-5-review.md`, following the base `phase-review.md` template's three-section spine + four pre-spine headers + the `## Phase 5-Specific Analyses` appendix verbatim.

Phase 5 commits reviewed: `b157e265` (rsh-5-1), `debf098e` (rsh-5-2). Phase-start baseline: `3e526a41`.

## What I verified independently (not transcribed from handoffs)

- **Scope discipline**: `git diff --name-only 3e526a41..HEAD` — zero `.ts`/`.tsx`, no `permission_callback` change, no sanitizer-wiring edit, no pagination change. `helpers.php` byte-unchanged (empty phase diff). A5 intact.
- **CSRF enumeration (rsh-5-1)**: re-ran the nonce/handler sweep — reproduced the same **seven** `wp_verify_nonce` sites (incl. the plan-omitted GET-nonce `AdminPages::handleAction` at `sek_config_action`, `PreviewController::handleTemplateRedirect`, `PostMeta::save`), five `wp_nonce_field` render sites, zero `wp_ajax_*`. Inspected all seven live sites: nonce-then-capability ordering intact everywhere; no GAP.
- **Readme filter facts**: verified against `section-editor-kit-pro/includes/RestController.php` — `MIGRATIONS_SWEEP_CHUNK_SIZE=100`, `MIGRATIONS_SWEEP_MAX_BATCH=200`, filter `sek_migrations_sweep_chunk_size` clamped `[1,200]`. Readme matches. rsh-3-review L3 substance closed.
- **Escaping sweep (rsh-5-2)**: reproduced per-theme counts (22/97/97). Confirmed no block-scoped `href`/`src` `{{ }}` left un-`esc_url`'d; no `esc_html($url)` left in classic href/src; every diffed `sek_text` sink byte-identical (comments only); `sanitize_hex_color` at the 3 color sites. wpi-6-4 guard intact.
- **Tests/browser**: both suites green per both evaluators (662+1skip free / 313 premium); rsh-5-2 evaluator ran a true agent-browser session on both sites. No baseline-red pass-through.

## Findings

- **C / H**: none.
- **M1** (route to Phase 6, NOT a Phase-5 blocker): `hero.blade.php:32,34` and `hero.php:37,39` interpolate the unsanitized `block-padding` field (`PASS_THROUGH_TYPES`, stored as free-text) into a `<style>` element → CSS-rule injection by an authenticated writer. Both dialects htmlspecialchars-escape `<`, so **no tag-breakout / no script execution** — CSS-rule injection only, hence Medium. This is genuinely **outside rsh-5-2's attribute-only contract** (both generator and evaluator correctly flagged it), so it is not a defect in the shipped Phase-5 work. Durable fix: server-side CSS-dimension validator for `block-padding` (or graduate it out of `PASS_THROUGH_TYPES`). Home: `rsh-6-1` (full-surface hardening review, already depends on rsh-5-2).
- **L1**: stale line-number citations in rsh-5-1's evidence table (doc-only; evaluator already noted; corrected in the review's appendix table).
- **L2**: rsh-5-1 recorded the coordination-note closure in session-012 but left the source token at `project-plan.md:195` reading `(open)`. **Resolved in this review** — per the template's mandatory flip-the-token rule (disposition (a) resolved-in-phase), I flipped it to `(closed: phase-5-review, from rsh-3-review L3)`, origin tag + body preserved verbatim, closure clause appended.
- **L3**: pre-existing benign double-encoding `esc_html(esc_url(...))` in classic `showreel.php:32,50` (safe; optional cleanup; not routed).

## Coordination-note sweep

One note was in play — the rsh-3-review L3 forward pointer (`project-plan.md:195`). Disposition **(a) resolved-in-phase**: rsh-5-1's readme genuinely closed the substance (verified), so I confirmed the closure landed in the diff, recorded it, and flipped the source token. No open notes remain. rsh-5-2 correctly emitted no carry-forward token (its hero `<style>` observation is now M1).

## Assumption Validation Log

A3 correctly left `Pending` by rsh-5-2 with a recorded rationale (template escaping is render-time pedagogy backstopped by the Phase-2 save sanitizer; not a direct test of the save-vs-migrate decision — Phase 6 synthesizes). Neither stale nor prematurely flipped. No finding. Phase 5 owns no other AVL rows.

## Lessons

All six referenced lessons (`sweep-table-in-handoff`, `enumerate-then-reconcile-for-completeness-contracts`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `test-failures-never-out-of-scope`, `premium-suite-default-test`, `agent-git-discipline`) confirmed genuinely applied against code evidence. One nuance: rsh-5-2's generator satisfied the browser reality-test via `wp eval-file`+curl and only the evaluator ran true agent-browser — letter held, spirit met at the evaluator layer (basis for a low-priority template recommendation). No new lessons, no weight changes, no deprecations/merges.

## Template recommendations (Section 3)

1. (medium) `documentation/standard.md` coordination-note step: flip the `(open)` token in its **source location**, not only emit a `(closed:)` line in the session file.
2. (low) `config/commands.json`: add `wp-eval-file-no-argv` gotcha note.
3. (low) `generator/general.md` browser guidance: require agent-browser (not a curl substitute) as the browser gate.

## Human-decision gate

This review's decision is **APPROVE** with M1 routed forward. Per the three-gate human-decision process, present the recommendation and the M1 routing to the human before advancing phase bookkeeping. On approval: advance `current_phase` → 5, set `next_task` → `rsh-6-1` (all five deps now passed), carry M1 into Phase 6 scope. No review-fix wave is required to pass Phase 5 (M1 is out-of-scope-forward and the Lows are doc/bookkeeping, L2 already resolved); a review-fix is optional only if the human wants an interim inline hero-template guard rather than the durable Phase-6 `block-padding` validator.

## Files written/modified by this review

- `.context/praxis/specs/rest-security-hardening/reviews/phase-5-review.md` — the review report (created).
- `.context/praxis/specs/rest-security-hardening/project-plan.md:195` — flipped L3 coordination-note token `(open)` → `(closed: phase-5-review)` (disposition (a)).
- `.context/praxis/specs/rest-security-hardening/tasks/rsh-5-review/handoffs/review-result-1.md` — this handoff.
