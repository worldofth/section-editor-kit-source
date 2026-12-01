# Review Fix — Phase 6

Standard review-fix flow per `templates/review/review-fix.md`. Adapt minimally for Phase 6's specific scope.

Working directory: `/data/projects/wp-component-editor/`

## Context Anchors

- spec_name: `wordpress-integrations`
- spec_path: `.context/praxis/specs/wordpress-integrations/`
- review_report_path: `.context/praxis/specs/wordpress-integrations/reviews/phase-6-review.md`

## Phase 6-Specific Notes

The review-fix scope is determined by the human-decision handoff (`handoffs/human-decision-result.md`) — read it before executing. The orchestrator passes the human-decision handoff as an additional dynamic context for this step, in addition to the review handoff. Honour the human's recorded decisions; do NOT re-ask for scoping.

Phase 6's likely review-fix shapes:

- **Trust-model adjustment** (if Decision 1 surfaced it): wpi-6-4's `wce_text()` either reinstates render-time kses with a permissive allowlist, or adds a Setting/per-field flag for opt-in. Touches `helpers.php` + `HelpersTest.php` + possibly `shortcode.yaml` (if per-field flag introduced).
- **Cross-plugin discovery refactor** (if Decision 1 surfaced it): wpi-6-3's `AdminPages::loadFieldTypes()` may be refactored to use a WP filter the premium plugin registers into (inverting the dependency direction). Touches `AdminPages.php` + `AdminPagesTest.php` + premium plugin's `Bootstrap.php` (to add the filter registration).
- **Touchpoint completion** (if Appendix C found a 5-touchpoint omission): a specific touchpoint edit (e.g., COMPOUND_FIELD_TYPES entry missed) added to `FieldRenderer.tsx`.
- **Assumption-log corrections** (if Appendix E found A-row drift): targeted spec.md edits to update A4/A6/A7 status as appropriate.
- **Test coverage gaps** (if Phase 3 qualitative surfaced them): missing scenario added to HelpersTest.php / ShortcodeField.test.tsx / useRegisteredShortcodes.test.ts / AdminPagesTest.php / ShortcodesRegisteredRouteTest.php.

## Inline Fix vs Task Creation vs Sub-Phase

Per `review-fix.md` Step 3 thresholds:

- **Inline fix** (default for small contained changes): ≤5 files, no rewrites of tests, no architectural changes, 1-3 findings in scope.
- **Task creation**: 4+ findings, OR 6+ files, OR test rewrites needed, OR architectural changes.
- **Sub-phase creation**: multiple interdependent tasks warranting their own review cycle (e.g., trust-model refactor that touches the Phase 3 Sage block templates too — interdependent with wpi-3-2's deliverable).

Trust-model adjustment scoped to wpi-6-4's deliverables is INLINE-eligible (≤3 files: helpers.php, HelpersTest.php, optionally shortcode.yaml). Trust-model adjustment extending to a new admin Setting is TASK-eligible (admin pages + REST endpoint for the Setting toggle + UI). Cross-plugin discovery refactor that inverts the dependency direction is SUB-PHASE-eligible (involves both plugins, new filter contract, new tests on both sides, warrants its own review).

Present the assessment with rationale; the human makes the final decision.

## Apply Lesson + Template Catalogue Changes

Per `review-fix.md` Step 4 "Apply Template Catalogue Changes" and "Apply Lesson Changes" sections. Apply Phase 6's approved Decision 2 + Decision 3 entries inline regardless of the code-fix decision path. These are metadata edits.

If any template file changes (add, rename, modify, delete), update `templates/composition-diagram.md` in the same review-fix pass per the section-update requirements in `review-fix.md`.

## Validation

After fixes complete, run validations from `config/commands.json` against the affected scope:

- Inline trust-model fix: `make test` (PHPUnit on the flipped HelpersTest), agent-browser sanity re-check on the published frontend.
- Cross-plugin discovery refactor: `make test` (PHPUnit on AdminPagesTest), independent dist tree-shake re-check, agent-browser sanity re-check on the field-type picker visibility.
- Touchpoint completion: `npm run type-check && npm run lint && npm run test && npm run build:premium`.

Fix all validation errors encountered, including pre-existing ones not caused by the fixes. The goal is clean validation pass.

## Progress Documentation

Record a `type: review-fix` progress session per the standard `review-fix.md` flow. The wpi-6-review documentation step (next) will record the overall review outcome; this step's progress entry covers the remediation specifically.

## Recommend Re-Review

After fixes complete, recommend running the phase review again as a re-review to verify the remediation lands cleanly. The re-review report goes to `reviews/phase-6-re-review.md`.

## Output Format

Per `review-fix.md` Output Format section — inline execution path OR task creation path depending on the chosen route.
