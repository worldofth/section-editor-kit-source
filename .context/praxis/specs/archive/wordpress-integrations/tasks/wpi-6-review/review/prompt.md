# Phase 6 Review — Premium Shortcode Field

You are conducting a single-phase code review for Phase 6 of the `wordpress-integrations` spec. The phase ships the premium shortcode field type end-to-end, plus a cross-phase remediation of a wpi-3-1 latent bug.

This prompt adapts `templates/review/phase-review.md` for Phase 6's specific scope. Read `phase-review.md` in full first — its three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is non-negotiable. This prompt adds Phase 6-specific focus areas as appendices after Section 3, never as competing top-level sections.

Working directory: `/data/projects/wp-component-editor/`

## Context

- spec_name: `wordpress-integrations`
- spec_path: `.context/praxis/specs/wordpress-integrations/`
- phase_number: `6`
- phase_title: `Premium shortcode field`

## Context Loading Procedure

Per `phase-review.md` Context Loading section, in order:

1. **Task index**: read `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`. Identify all phase 6 tasks: wpi-6-1, wpi-6-2, wpi-6-3, wpi-6-4, wpi-6-5, wpi-6-6, wpi-6-7. Note IDs, statuses, complexity estimates, deviations arrays, and lessons arrays.
2. **Progress sessions**: read `progress/index.yaml`. Filter `sessions` for entries with `task_id` in the Phase 6 list. Read every matching session `.md` file for the full narrative — decisions, deviations, retries, reflections.
3. **Task-creation handoffs**: for each Phase 6 task, read `tasks/<task-id>/handoffs/task-creation-result.md`. Compare the task author's stated intentions against the actual execution outcomes.
4. **Previous review check**: glob `reviews/phase-6-review.md` and `reviews/phase-6-re-review.md`. If a previous report exists, this is a re-review — read it and scope the diff to only remediation commits since.
5. **Git history**: `git log --oneline` to find Phase 6 commits. Identify start + end commits.
6. **Git diff**: `git diff [phase-6-start-commit]..HEAD`. For re-reviews, scope to remediation commits only.
7. **Lessons**: read `lessons/index.yaml` for summaries, then read all `lessons/*.md` detail files for the six unique prescribed lessons across Phase 6 tasks: `wp-cross-plugin-hook-contract` (weight 3, prescribed by wpi-6-2 + wpi-6-3), `acceptance-criteria` (weight 4, prescribed by wpi-6-4 + wpi-6-7), `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4, prescribed by wpi-6-4 + wpi-6-7), `test-failures-never-out-of-scope` (weight 5, prescribed by wpi-6-4), `mock-referential-stability` (weight 2, prescribed by wpi-6-5), `barrel-files` (weight 3, prescribed by wpi-6-6).
8. **Config**: read `config/commands.json` for validation commands.

## Analysis Dimensions

Per `phase-review.md` Analysis Dimensions section, assess all changes across these dimensions:

- **Security**: OWASP top 10, authentication, authorization, input sanitization, secrets exposure. Particular focus this phase: the wpi-6-4 trust-model decision (removing wp_kses_post means script tags survive render) — assess whether this is a defensible position given WP core's the_content parallels OR whether render-time sanitisation should be reinstated with a permissive allowlist.
- **Type safety**: violations or potential runtime errors. Particular focus: wpi-6-6's 5-touchpoint discipline (FieldType union, SectionConfigField discriminated union, etc.); a touchpoint omission produces TS2322 at compile or runtime error.
- **Logic correctness**: edge cases not handled, off-by-one errors. Particular focus: wpi-6-4's wce_compose_shortcode_value composer (does it handle empty atts, missing tag key, special characters in attribute values?).
- **Pattern consistency**: adherence to patterns established in the codebase. Particular focus: wpi-6-3's free→premium dependency direction; wpi-6-2 + wpi-6-3 cross-plugin hook contract compliance; wpi-6-6 new-field-type 5-touchpoint matches global-section precedent.
- **Performance**: TanStack Query default settings on the useRegisteredShortcodes hook — should it `staleTime` longer than the inherited 30_000 since registered shortcodes change rarely?
- **Test coverage**: HelpersTest.php updates, ShortcodeField.test.tsx scenarios, AdminPagesTest.php cross-plugin merge tests, useRegisteredShortcodes.test.ts.
- **Assumption validation log**: A4 confirmation (wpi-6-6) + A6 verdict (wpi-6-7) + A7 update (wpi-6-4) all landed. Verify each.

## Phase 6-Specific Appendices

After Section 3 (and before the final Recommendation), include `## Phase 6-Specific Analyses` with the following appendices:

### Appendix A — Cross-Phase Remediation Audit (wpi-6-4 vs wpi-3-1)

wpi-6-4 corrected a latent bug shipped in wpi-3-1 / wpi-3-2: `wce_text()` applied `wp_kses_post()` at render time, contradicting WordPress core's the_content filter chain and stripping CF7's `<form>` output. Audit:

- Verify `wp_kses_post` is GONE from `site/web/app/plugins/wp-component-editor/includes/helpers.php` (`rg -F 'wp_kses_post' helpers.php` returns zero).
- Verify HelpersTest.php was FLIPPED, not deleted: the original `test_wce_text_strips_form_elements_in_kses_context` is renamed to `test_wce_text_preserves_form_elements` and asserts the opposite.
- Verify `wce_compose_shortcode_value` is present and escapes attribute keys (`sanitize_key`) + values (`esc_attr`).
- Verify spec.md row A7 has the post-Phase-3 audit + remediation acknowledgement appended (dated 2026-05-25).
- Verify wpi-6-7's browser test confirms CF7 forms render as functional `<form>` elements on the published frontend.

Flag any gap as Critical (cross-phase remediations carry audit-trail load that single-task fixes do not).

### Appendix B — Cross-Plugin Field-Type Discovery Architecture Audit (wpi-6-3)

wpi-6-3 introduced a free→premium dependency direction: the free plugin's `AdminPages::loadFieldTypes()` now reads the premium plugin's `configs/field-types/` directory. Assess:

- Architectural soundness: is the `is_plugin_active()` gate sufficient to keep the dependency conditional? Does the premium-absent case produce byte-identical pre-task results?
- Scalability: when a second premium field type is added (post-Phase-6), does this architecture extend cleanly, or does it need refactoring into a registry pattern (premium plugin registers via a WP filter that the free plugin reads)?
- Test coverage: the three new PHPUnit tests in AdminPagesTest.php — are they sufficient or are edge cases missing (e.g., what if the premium directory exists but contains malformed YAML)?

Recommend in Section 1 if architectural reshape is warranted; recommend in Section 3 if the pattern should be codified as a new template variant.

### Appendix C — New-Field-Type 5-Touchpoint Completeness (wpi-6-6)

Verify all 5 touchpoints + the bonus COMPOUND_FIELD_TYPES + the ambient .d.ts entry:

- `src/types/index.ts`: `'shortcode'` in FieldType union + ShortcodeFieldConfig discriminated variant.
- `src/components/fields/FieldRenderer.tsx`: LAZY_FIELD_COMPONENTS guarded by `__FEATURE_FIELD_SHORTCODE__`, ALL_KNOWN_FIELD_TYPES set entry, COMPOUND_FIELD_TYPES set entry.
- `vite-plugins/feature-flags.d.ts`: `__FEATURE_FIELD_SHORTCODE__` ambient declaration.
- `schemas/component.schema.json`: regenerated to include the new type (proves `npm run generate:schema` ran).

Run the sweep:

```bash
cd /data/projects/wp-component-editor/ && rg -F "'shortcode'" src/types/index.ts src/components/fields/FieldRenderer.tsx
cd /data/projects/wp-component-editor/ && rg -F '__FEATURE_FIELD_SHORTCODE__' src/components/fields/FieldRenderer.tsx vite-plugins/feature-flags.d.ts
cd /data/projects/wp-component-editor/ && rg -F '"shortcode"' schemas/component.schema.json
```

Any missing touchpoint is a Critical finding.

### Appendix D — Bundle Tree-Shake Verification

Independently re-run the bundle tree-shake check:

```bash
cd /data/projects/wp-component-editor/ && npm run build:free && rg -F 'ShortcodeField' site/web/app/plugins/wp-component-editor/dist/
cd /data/projects/wp-component-editor/ && npm run build:premium && rg -F 'ShortcodeField' site/web/app/plugins/wp-component-editor-pro/dist/
```

- Free dist: ZERO matches expected. ANY match is a Critical finding (symbol leak into free build — marketing/branding leak even if runtime gate prevents rendering).
- Premium dist: at least ONE match expected.

### Appendix E — Assumption Validation Log Closure (A4, A6, A7)

- **A4**: should be `Confirmed` after wpi-6-6's documentation step. Verify the spec.md row reflects this with Validated When `Phase 6 (wpi-6-6)`.
- **A6**: status set by wpi-6-7's documentation step (`Confirmed` if v1 freeform editor is sufficient; `Refined` if the live UX revealed enhancement needs). Verify the wpi-6-7 generator handoff's A6 assessment matches the spec.md update.
- **A7**: original wpi-3-2 confirmation stands but wpi-6-4 appended the kses-regression-and-remediation note. Verify the appended sentence is present + dated 2026-05-25.

Any A-row that drifted into Pending state despite Phase 6 producing evidence is a Medium finding — the spec is the contract.

### Appendix F — Trust-Model Disposition (wpi-6-4 wp_kses_post removal)

wpi-6-4 removed `wp_kses_post` from `wce_text()`. This is a trust-model choice with cross-cutting impact: every wce_text consumer (every Sage block template touched by wpi-3-2) now ships unsanitised HTML at render time.

Assess:

- Is the trust model defensible? (Matches WP core's the_content; field content is trusted-editor-content; save-time kses is the canonical security boundary.)
- Should the trust model be more prominent? Options:
  - **Status quo**: keep as-is; rely on save-time kses + the `wpce_text_value` filter for theme-side opt-in to render-time sanitisation.
  - **Add a Setting**: an admin toggle for render-time sanitisation; off by default.
  - **Per-field flag**: shortcode field always passes through; text/textarea/wysiwyg fields could individually opt into render-time kses.
  - **Stricter default + opt-out**: reinstate render-time kses with a permissive allowlist that includes `<form>` and `<input>`; provide a per-field opt-out for shortcode field.

This is a Section 1 finding (security-class) AND potentially a Section 3 recommendation (catalogue pattern around "trust-model decisions on render-time security gates"). Surface both.

### Appendix G — CF7 Functional Submission Evidence (wpi-6-7)

wpi-6-7's browser test is the load-bearing acceptance evidence for Phase 6. Verify:

- Scenario 5 (functional submission) was actually attempted, not just markup-present.
- Submission outcome is documented (success message OR validation failure OR network POST evidence).
- Screenshot `checkpoint-04-cf7-submitted.png` exists and supports the documented outcome.

A render-only browser test that omits submission is a Critical `acceptance-criteria` violation. The spec's Phase 6 acceptance criterion is "rendered output matches what a hand-authored shortcode of the same shape would produce" — markup-equivalent is not enough; functional-equivalent is the bar.

## Recommendation Decision Criteria

Per `phase-review.md` Recommendation Decision section:

- **APPROVE**: all 5-touchpoint integration complete, bundle tree-shake correct, A4/A6/A7 closed, CF7 functional submission proven, no Critical findings.
- **REQUEST_CHANGES**: minor gaps (e.g., A6 assessment vague, screenshot quality issues, missing rg sweep in one of the test classes) that are fixable by review-fix.
- **BLOCK**: Critical findings (tree-shake fails, CF7 form not rendering, 5-touchpoint omission, cross-phase remediation incomplete).

## Output Format

Write the report to `.context/praxis/specs/wordpress-integrations/reviews/phase-6-review.md` (or `phase-6-re-review.md` for re-reviews).

Follow the canonical format in `phase-review.md` Output Format section: pre-spine headers (Summary, Changes Overview, Validation Results, What's Good), Section 1 (Code Findings: Critical/High/Medium/Low + Process Observations), Section 2 (Lesson Recommendations: Prescribed vs Applied Analysis + Suggested Actions), Section 3 (Template Catalogue Recommendations: Task Design Assessment + Manifest Summary + Pattern Observations + Specific Recommendations), then the Phase 6-Specific Analyses appendices (A through G), then the Recommendation.

### Three-Section Spine Enforcement (Non-Negotiable)

The three-section spine MUST appear in full in every review report, regardless of content. This means:

- `## Section 1: Code Findings` always appears, even if zero findings exist. In that case, the section contains `_No code findings._` (one line) under each severity heading; the severity headings themselves (Critical / High / Medium / Low) still appear with the empty-state marker.
- `## Section 2: Lesson Recommendations` always appears, even if no new lessons or weight adjustments are recommended. In that case, both sub-headers (`### Prescribed vs Applied Analysis` + `### Suggested Actions`) still appear; `Suggested Actions` contains `_No lesson recommendations._` (one line).
- `## Section 3: Template Catalogue Recommendations` always appears, even if no template changes are recommended. All four sub-headers (`### Task Design Assessment` + `### Manifest Summary` + `### Pattern Observations` + `### Specific Recommendations`) still appear; empty subsections contain `_No specific recommendations._` (one line).

Empty subsections still keep their headings because the downstream `human-decision.md` step presents three sequential decision gates (one per section); a missing section means the corresponding decision gate has nothing to populate and the human-decision step silently reduces to fewer than three gates. The empty-state marker (`_No ... recommendations._`) makes the absence explicit and visible.

Phase-specific concerns layer as appendices AFTER Section 3 and BEFORE the Recommendation, NEVER as competing top-level sections that would erase the spine. Phase 4's review prompt is the canonical worked example.
