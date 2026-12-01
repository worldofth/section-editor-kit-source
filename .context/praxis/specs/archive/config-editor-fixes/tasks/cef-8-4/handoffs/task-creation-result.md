# Task Creation Result — cef-8-4

## Task overview

cef-8-4 is the final Phase-8 implementation task: a round-trip verification of the Arc-B config-editor-authored fixture (cef-8-3's `kitchen-sink-arc-b.yaml`) through the WordPress content-edit → save → render pipeline. It mirrors cef-7-7's verification-pass shape: author a content page using the kitchen-sink section, populate every field with test values, save, render the public page, verify DOM + storage, and produce `arc-b-verification.md` with per-field verdicts compared against cef-7-7's Arc-A baseline. The deliverable's Recommendations section is the formal gate for cef-8-5+ fix tasks (authored post-hoc via `/create-tasks`) and for the Phase 8 review's APPROVE / BLOCK decision.

Regressions (cef-7-7 passed, cef-8-4 failed on the same handle) are the most important class of finding — they are the exact bugs the config-editor surface was exercising, and the whole spec exists to catch them.

## Template catalogue patterns referenced

The generator prompt adapts `.claude/templates/generator/audit.md` as the structural spine — auditor framing, single-deliverable discipline, no-fix discipline for bugs surfaced, scope-containment via `git diff`, restore-fixtures-on-exit. The shape is heavily modelled on cef-7-7's verification-pass prompt (which itself adapted audit.md for verification): the generator authors a content page (mutating WP state, not code state), the page is Trashed at session end (not permanently deleted — audit trail preservation), and the test fixture is never modified.

The paired runbook `generator/verification-procedure.md` is modelled on cef-7-7's audit-procedure with Arc-B adaptations: Step 0 prereqs (including confirming kitchen-sink-arc-b.yaml exists — cef-8-3 must have completed), Step 1 URL verification (per `spec-assumed-URL-verification`), Step 2 author content page, Step 3 populate fields with deterministic test values distinct from Arc-A's, Step 4 save via Gutenberg Publish, Step 5 WP-CLI storage verification (the fallback channel when DOM is blocked), Step 6 render + DOM verify, Step 7 per-field verdict table, Step 8 group findings by severity, Step 9 trash test page, Step 10 close browser, Step 11 scope containment check, Step 12 write deliverable, Step 13 self-check. The browser-crash fallback via analysis is explicitly documented as Step 6's contingency branch (cef-7-7 hit a ksSections Blade crash and fell back; the procedure anticipates Arc B may hit similar or different crashes).

The deliverable structure (`generator/deliverable-structure.md`) mirrors cef-7-7's verification-pass.md structure: header with assertions, criterion-match-vs-baseline table (5 must-pass rows), per-field verdict table ordered alphabetically, regressions subsections, new-bugs subsections, Arc-B quirks grouped with counts, blocked-fields enumeration, stored-data JSON, Recommendations-for-cef-8-5+ with spec-closure verdict, screenshots list, out-of-scope, git status. The Recommendations section carries the spec-closure verdict (READY / BLOCKED / PARTIAL) which feeds directly into the Phase 8 review's APPROVE / REQUEST_CHANGES / BLOCK decision.

The evaluator adapts `.claude/templates/evaluator/prompt.md`: Phase 1 mechanical checks all `not-applicable`; hard-gate scope containment is Phase 1 (directory-targeted `git diff`, test-page-in-Trash check via WP-CLI spot-check); Phase 2 is deliverable completeness (section presence, cross-reference checks — regressions listed in Regressions must match rows in Per-Field Table); Phase 3 is qualitative review with specific sub-phases: verdict accuracy vs cef-7-7 baseline (spot-check 3 rows), regression completeness (read cef-7-7's table exhaustively, confirm no Arc-A-pass → Arc-B-fail slipped through), HEADLINE sectionId verification (a Critical-severity check on its own), spec-closure verdict soundness, Arc-B-vs-Arc-A parity citation, browser-crash fallback documentation check, no-fix discipline cross-reference.

The documentation prompt uses `.claude/templates/documentation/deviation.md`. cef-8-4 is the spec's closing validation; the session captures spec-closure readiness, the commit message mirrors cef-7-7's `chore` verb, and the task's deviation array absorbs any fallback applied.

## Validations rationale

The task's `validations: [browser]` matches the index entry. Rationale identical to cef-8-3:

- `type-check`, `lint`, `test`, `build`, `php-test` — excluded; no code modification is in scope. The evaluator's Phase 1 scope-containment catches any accidental edit.
- `browser` — REQUIRED. The verification is defined by driving the content-edit flow via agent-browser, saving, and rendering the public page. Without browser validation nothing is exercised.

This mirrors cef-7-7's (browser-only validation for a verification pass that authors no code).

## Prompt design choices

The generator prompt is optimised for **faithful cef-7-7-shape verification + rigorous regression detection + explicit spec-closure verdict**. Three specific risk patterns:

1. **Missing a regression.** A field passed in cef-7-7 and fails in cef-8-4 but the generator marks it "no change" because they didn't cross-reference carefully. The evaluator's Phase 3b exhaustively reads cef-7-7's table and compares handle-by-handle to cef-8-4's Per-Field Table. The generator is told to record the cef-7-7 verdict per row, forcing the comparison to happen.

2. **HEADLINE glossed.** F-4 (sectionId propagation) is the Phase-7/8 headline test. The generator might sample it briefly and move on. The evaluator's Phase 3c treats sectionId as a Critical check: the stored value must match cef-8-3's `value:` YAML key, verified by reading the Arc-B YAML.

3. **Browser-crash panic.** cef-7-7's procedure was written before the ksSections crash was anticipated; cef-7-7 handled it brilliantly by falling back to WP-CLI. cef-8-4 may hit a similar or new crash. The prompt explicitly codifies the fallback in Step 6 of the procedure and in the "Browser-Crash Fallback" section of the prompt itself — the generator knows the fallback is first-class, not a panic response.

Two static context files (paired procedure + deliverable structure). No other static context; all context is runtime-read.

Predecessor Output names cef-8-3's authoring-notes as the primary predecessor input (blocks / bugs surfaced / common-options populated) and cef-7-7's verification-pass as the baseline reference. cef-7-8 / cef-7-9 fixes are flagged so the generator attributes stable live-preview + oembed behaviour to them rather than classifying as new behaviour.

The evaluator is optimised for **verdict-accuracy verification + spec-closure soundness**. The regression-completeness sub-phase (Phase 3b) is the most novel — it requires the evaluator to do its own handle-by-handle cross-reference against cef-7-7, not trust the generator's "no regressions" claim. The HEADLINE check (Phase 3c) is Critical-severity because sectionId is the spec's headline outcome since cef-4-3.

The documentation prompt is standard-deviation-variant. The session explicitly names the spec-closure verdict so Phase 8 review and the human can read the verdict directly from the progress session without cross-referencing the deliverable.

## Concerns and risks

- **Depends on cef-8-3 producing a valid fixture.** If cef-8-3's Arc-B YAML is structurally broken (missing fields, shape drift that prevents load), cef-8-4 cannot author a content page. The generator's Step 0 prereq includes confirming the fixture exists and is loadable. If it doesn't, STOP and surface — cef-8-3 needs re-work before cef-8-4 can run.

- **cef-8-3 may have blocked fields.** If cef-8-3 could not author some field types (cef-8-1 Broken + cef-8-2 no-fix, or new bugs surfaced during authoring), those fields are absent from the Arc-B fixture. cef-8-4 cannot verify them. The deliverable's "Fields Blocked" section documents the gap; the per-field verdict table marks those as "not-tested (not in Arc-B fixture)"; the Recommendations section surfaces the gap for cef-8-5+.

- **Regression detection depends on baseline read.** If cef-7-7's verification-pass.md has been updated or re-ordered between cef-7-7 and cef-8-4's runtime, the comparison may misalign. Mitigation: cef-7-7 is passed and its verification-pass.md is effectively frozen; the generator reads it at runtime per `handoff-runtime-read`; the evaluator re-reads it for Phase 3b.

- **Test-page permanence risk.** If the generator fails mid-session and doesn't Trash the test page, it remains Published (or Draft) in the WP admin. A future cef-8-4 iteration (or another task) may hit the polluted state. Mitigation: the evaluator's Phase 1c WP-CLI spot-check confirms the page is in Trash. If Docker is unavailable, the check is skipped and a human should manually verify.

- **Blade consumer reuse.** cef-8-3 instructed the generator to REUSE `kitchen-sink.blade.php` as the Blade consumer for kitchen-sink-arc-b. This is intentional — the Blade shouldn't need a re-author; Arc B's value is testing the save path, not the render path. But if cef-8-3's YAML used renamed handles (`arcBKsText` vs `ksText`), the Blade `{{ $data['ksText'] }}` reads won't resolve. cef-8-4's verification will flag DOM renders as empty for renamed handles. The deliverable's Arc-B-specific-quirks section absorbs this; the cef-8-3 authoring-notes should have flagged the rename in its Recommendations so cef-8-4 knows to expect it.

- **WP-CLI dependency.** The fallback channel requires Docker + WP-CLI access inside the `php-cli` container. If WP-CLI is unavailable or the container is misconfigured, the fallback can't run. The procedure says "apply browser-crash fallback"; if the fallback itself is blocked, the generator should escalate. Unlikely (cef-7-7 used it successfully) but possible.

- **Spec-closure verdict fidelity.** The generator's Recommendations section gives READY / BLOCKED / PARTIAL. The Phase 8 review consumes this verdict as an input to its own APPROVE / REQUEST_CHANGES / BLOCK decision. A misaligned verdict (BLOCKED when the findings are all minor) would mislead the human. Mitigation: the evaluator's Phase 3d checks verdict-consistency; the human at Phase 8 review can override.

- **Thin mechanical validation.** `validations: [browser]` means no automated gate on the verification's conclusions. A subtle arithmetic error in the verdict counts, or a missing handle in the per-field table, is caught only by the evaluator's qualitative review. This is acceptable — verification is inherently qualitative — but cef-8-4's evaluator must review more thoroughly than a mechanical-heavy task's evaluator.

## Revisions applied post-phase-review

- **M3 (verdict vocabulary enumeration)**: Replaced the scattered verdict references in the generator's How to Work section with an explicit "Per-field verdict vocabulary" subsection enumerating `pass / fail-save / fail-render / partial / blocked / not-tested` with definitions matched to cef-7-7's convention, plus a "Change? column vocabulary" subsection for `no change / FIXED / REGRESSED / NEW FINDING`. The generator's wording is now consistent whether the verdict is storage-only or full DOM-verified.
