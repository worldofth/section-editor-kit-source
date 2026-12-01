# Documentation Result: pds-2-2

```yaml
session_file: .context/praxis/specs/plugin-directory-submission/progress/session-009.md
session_number: 9
commit_message: |
  [pds-2-2]: feat - Default to classic rendering and add sek_render_sections() template tag

  The default render mode flips from 'sage' to 'classic': plain PHP is what a stock WordPress theme can run, making it the right default for a directory plugin. Sage/Acorn themes opt in via the existing sek/render_mode filter (returns 'sage'). Both Sage themes gained that filter; starterkit-classic's now-redundant classic filter is removed.

  Added SectionRenderService::renderPage() — a page-level section walk that does not descend into instances (mirrors theme loops). The global slot publishes $GLOBALS['sek_section_render_service'] in sek_bootstrap(); includes/helpers.php gained sek_render_sections() template tag, wrapping the slot with echo-usage, fallback to the_content() outside preview, and current-post defaulting.

  Classic preview now honours custom page templates assigned to pages, via get_page_template_slug() vetting (no .., no leading /, NUL-free, validate_file() === 0).

  Seven deviations documented: D1–D4 from iteration 1 (renderPage() empty-case logic, scope-expanding e2e fix, docblock addition, extra edge-case tests), D5–D7 from iteration 2 (maker-sanctioned Playwright green fixes: classic fixture twins, mass-migration-test relocation, Sage preview hierarchy resolution).

  Playwright spot-check projects pass on configured themes (free: starterkit-classic; premium: starterkit). Pass S unchanged (4 pre-existing findings in hidden files / headers).

  Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>

task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""

task_status_change:
  from: pending
  to: passed

phase_completed: null

deviations_recorded:
  - type: implementation_approach
    description: "D1: renderPage() returns '' outside preview when no section instance is visited (covers values with only non-sections or only orphans; matches theme loop and prompt's stated fallback-to-the_content() purpose). Budget-counted (pre_approved: false, budget_counted: true)."
  - type: scope_expansion
    description: "D2: tests/e2e/free/inactive-fields.spec.ts locator scoped to .sek-editor (pre-existing false-red at HEAD; fixed under test-failures-never-out-of-scope). Pre-approved, not budget-counted."
  - type: technical_constraint
    description: "D3: SectionRenderService class docblock lists renderPage() as third entry point (edit outside named Boundaries regions but required for accuracy). Not pre-approved, not budget-counted."
  - type: implementation_approach
    description: "D4: Extra tests (TemplateTagTest exception error divs, sek_render_sections() current-post default, missing-slot positive control, render()-counts-2 contrast; PreviewControllerTest hierarchy tests, sage-selects-sage renderMode test). Load-bearing edge cases. Not pre-approved, not budget-counted."
  - type: scope_expansion
    description: "D5: Classic .php twins for Blade-only e2e fixtures (kitchen-sink-free, kitchen-sink-premium, _test-data-dump, mass-migration-test); escaping matches Blade's {{ }}; live parity confirmed byte-identical. Fixes free Playwright blocker. Maker-sanctioned, not budget-counted."
  - type: scope_expansion
    description: "D6: mass-migration-test Blade fixture moved (byte-identical, git mv + restore --staged) from Sage theme to e2e fixtures so Sage-mode starterkit can render it. Fixes premium Playwright blocker (Layer 2 fragments). Maker-sanctioned, not budget-counted."
  - type: implementation_approach
    description: "D7: Sage full-page preview resolves page|single→singular→index via view()->exists() (was hardcoded view('single'), threw InvalidArgumentException on starterkit). New locateSageView() seam; returns '' when no candidate. Tested with three PHPUnit cases. Prevents fatal on any Sage theme. Maker-sanctioned, not budget-counted."

diagram_updates: null

audit_summary: null

assumption_validation_log_audit:
  log_section_exists: true
  log_rows_evaluated: [A1, A2, A3, A4, A5, A6, A7]
  disposition:
    - row_id: A1
      previous_status: Pending
      current_status: Pending
      reason: "Not exercised in pds-2-2; validated in pds-2-5 (end-to-end flow with theme writes)."
    - row_id: A2
      previous_status: Pending
      current_status: Pending
      reason: "Precondition supplied by pds-2-2 (classic preview now honours assigned page template via get_page_template_slug()). Full validation defers to pds-2-5 browser pass."
    - row_id: A3
      previous_status: Pending
      current_status: Pending
      reason: "Not exercised in pds-2-2; validated in pds-2-5 (end-to-end flow, browser verification of edit branch)."
    - row_id: A4
      previous_status: Pending
      current_status: Pending
      reason: "Remains at partial-evidence level from pds-2-1 (PHPUnit classic-mode render test with metadata-only fixtures). pds-2-2 adds no new evidence; browser-side validation defers to pds-2-5."
    - row_id: A5
      previous_status: Pending
      current_status: Pending
      reason: "Not exercised in pds-2-2; production domains not yet bought. Validated in pds-6-1 (pre-submission checklist)."
    - row_id: A6
      previous_status: Pending
      current_status: Pending
      reason: "Not exercised in pds-2-2; validated in pds-5-2 (local Plugin Check run against packaged artifact)."
    - row_id: A7
      previous_status: Pending
      current_status: Pending
      reason: "Not exercised in pds-2-2; validated in pds-5-review or pds-6-3 (human review gate)."

coordination_notes_emitted: 5
coordination_notes:
  - "[pds-2-2] docs-site/src/content/docs/defining-sections/render-pipeline.mdx:60-61 — stale documentation (default and Sage opt-in swap); docs-site repo not editable."
  - "[pds-2-2] docs-site/src/assets/screenshots/manifest.yaml:483 — stale reference to old mass-migration-test path; now at tests/e2e/fixtures/views/blocks/; comment-only, no capture breaks."
  - "[pds-2-2] pds-2-3 — sek_render_sections() template tag needs a docs page (output contract, preview behaviour, the_content() fallback); docs-site repo."
  - "[pds-2-2] pds-6-4 — starter-kit ZIP must carry starterkit/app/filters.php's new sek/render_mode opt-in (pds-6-4's unzip check covers it)."
  - "[pds-2-2] pds-6-2 — one new theme-facing function sek_render_sections() joins prefix inventory (reviewer's prefix-rationale synthesis)."
```

## Handoff Notes

**Mechanical verification — Task-level deviations array:**  
pds-2-2 deviations array now contains 7 entries (D1–D7), all populated with description, pre_approved, and budget_counted. No empty deviations array present. `rg '^\s*deviations: \[\]' tasks/index.yaml` does not match pds-2-2.

**Sweep table integrity (generator results):**  
Both generator results include comprehensive Step 7 sweep tables covering pre-flip hits, render-mode searches, and decision columns. Iteration 1 table: 20 rows covering all render-mode hit locations and exempt-text-domain rows. Iteration 2 table: 3 rows showing only changes from iteration 1 (shifted line numbers, new Sage-hierarchy code). All rows align with source-of-truth `SectionRenderer::renderMode()` post-flip.

**Playwright result lines (evaluator-verified):**  
- Free: `2 skipped`, `25 passed (22.9s)` (pre-existing premium-only chains 3.1 and 5.1).
- Premium: `33 passed (36.9s)`.
- Both runs sequential; themes as configured (free: starterkit-classic, premium: starterkit).
- Evaluator re-ran and confirmed same result (exit 0 both projects).

**Plugin Check Pass S count line (evaluator-verified):**  
`4 findings (3 ERROR, 1 WARNING)`: `.phpunit.result.cache` (B004, hidden files), `phpunit.xml.dist` (B005, application detected), `readme.txt` (B043, outdated header), `.gitignore` (B044, hidden files). No findings in touched files; no new `phpcs:ignore` added. Command verbatim from `pcp-baseline.md` § 2.

**Assumption Validation Log audit summary:**  
All seven rows (A1–A7) reviewed. No row reaches validating phase in pds-2-2. A2 precondition supplied (classic preview now honours assigned page template). No spec.md edits performed (per prompt: "do not narrate a `spec.md` edit you did not make"). All rows stay Pending; per-row reasons recorded in session (A1–A7 reasons state their validation phase location).

**Coordination notes self-grep verification:**  
```
rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/plugin-directory-submission/progress/session-009.md
```
Returns 5 matches (lines 110–126 of session file). Matching count = emitted count (5 open notes). All notes follow canonical format: `COORDINATION-NOTE (open): [task-id]` at line start.

**Lessons applied (cross-check against prescribed + universal):**  
Prescribed: section-callsites-must-mirror-reconciliations-recursive-descent, refactors-replace, playwright-concurrent-dispatch-shared-docker-race, sweep-table-in-handoff, handoff-runtime-read, plugin-main-file-is-not-global-scope, fixture-isolation-for-round-trip-tests.

Universal (verified present in code / session): test-failures-never-out-of-scope (D2 fix and D6 uncovered Layer 2 failure both root-caused and fixed in-task).

All load-bearing lessons cited in session-009.md Lessons Applied section.

**Files changed (git status verified):**  
Plugin: SectionRenderer.php, SectionRenderService.php, PreviewController.php, helpers.php, section-editor-kit.php, BootstrapTest.php, SectionRenderServiceTest.php, PreviewControllerTest.php, TemplateTagTest.php (new).  
Themes: sage/app/filters.php, starterkit/app/filters.php, starterkit-classic/functions.php.  
e2e: tests/e2e/fixtures/blocks/{kitchen-sink-free, kitchen-sink-premium, _test-data-dump, mass-migration-test}.php, tests/e2e/fixtures/views/blocks/mass-migration-test.blade.php, tests/e2e/free/inactive-fields.spec.ts.  
Deleted: site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php (moved).

**Deviation budget impact:**  
Current_count: 0 + 1 (D1) = 1.  
Sanctioned_count: 3 + 3 (D5, D6, D7) = 6.  
Tasks_with_deviations: [pds-1-4, pds-2-2].  
Healthy band for 20 implementation tasks: 4–8 deviations. Current: 1 budget-counted + 6 sanctioned = 7 total tracked deviations across both tasks, well within healthy band.

**Phase completion:**  
Phase 2 is not complete: pds-2-3, pds-2-4, pds-2-5 are still pending. Stays at phase_completed: null.

**Next task:**  
pds-2-3 (dependencies: pds-2-1 ✓, pds-2-2 ✓ now passed).
