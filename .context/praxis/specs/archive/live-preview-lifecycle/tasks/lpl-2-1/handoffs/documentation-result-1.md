# Documentation Result — lpl-2-1: Invert the anchor contract in both render engines

## Handoff Data

```yaml
session_file: .context/praxis/specs/live-preview-lifecycle/progress/session-003.md
session_number: 3
commit_message: |
  [lpl-2-1]: feat - Invert anchor contract: thread $sekAttr instead of wrapper divs

  Inverted the live-preview anchor contract so no render path emits a
  plugin-owned wrapper around sections anymore. Instead, render entry points
  thread a $sekAttr view variable — ` data-section-id="{id}"` in preview
  context, empty string on live pages — and templates place {!! $sekAttr !!}
  on their top-level element. This makes preview DOM byte-faithful to live
  output.

  Added four threading points: SectionRenderService::renderSection (fragments),
  SectionRenderService::renderSectionInstance (REST, always passes ''),
  sek-section.blade.php (computes via isPreviewContext() gate), and error
  divs. Added SectionRenderer::isPreviewContext() static predicate returning
  true during full-page/popup previews only.

  For templates not yet migrated, detection checks if rendered output contains
  the marker and wraps unmarked fragments in legacy <div> as fallback, warning
  in console to name the template and fix. Full-page detection injects warnings
  similarly (except for __global_wrapper__ instances, which render through
  premium resolution with no template of their own).

  Removed dead renderEnvelope() method and include_envelope request-handling
  code per lesson refactors-replace. Both engines build $sekAttr identically
  via esc_attr() per lesson cross-source-schema-parity. Detection granularity
  mirrors walkSectionArrays exactly per lesson section-callsites-must-mirror-
  reconciliations-recursive-descent.

  Fragments payload shape gains optional warnings array:
    { fragments: Record<sectionId, html>, warnings?: Array<{ sectionId, templatePath, message }> }

  All validations pass: php-test (476+261 tests), type-check, lint, Vitest (2054 tests),
  both builds (free/premium), and browser scenarios A–C (editor structure,
  iframe loads, full-page/fragment/popup detection+fallback, engine parity).

  Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null
deviations_recorded: []
diagram_updates:
  diagrams_checked: 2
  diagrams_affected: 2
  actions:
    - path: .context/praxis/diagrams/preview/live-update-cycle.md
      action: flagged_outdated
      reason: "Code changed in task lpl-2-1: fragment wrapper removed, detection-with-fallback + warnings payload added; refresh scheduled in lpl-5-1"
    - path: .context/praxis/diagrams/preview/initial-load-sequence.md
      action: flagged_outdated
      reason: "Code changed in task lpl-2-1: wrapper emission removed, isPreviewContext() gate + full-page detection warnings added; refresh scheduled in lpl-5-1"
audit_summary: null
```

## Assumption Validation Log Audit Results

### Rows Updated

**A4 (Popup anchors harmless)**: ✅ CONFIRMED
- **Evidence**: Generator handoff reports PHPUnit tests added for popup assertions and `isPreviewContext()` truth table; evaluator confirmed all popup tests pass (mixed into the 48-test `PreviewControllerTest.php` suite).
- **Validation method**: PHPUnit tests `test_popup_renders_with_preview_marker` and `test_popup_emit_data_section_id_in_preview_context` + `isPreviewContext()` truth table assertions.
- **Outcome**: Popup renders emit anchors with no reload script; all assertions pass; `isPreviewContext()` returns true in popup mode as designed.

**A2 (No live-site consumers of data-section-id)**: ✅ REFINED
- **Evidence**: Evaluator handoff provides categorised consumer-grep table with zero live-page consumers. In-repo search found: kitchen-sink hardcoded double-emission (lpl-2-2's fix), partial's own emission (source not consumer), preview.ts client code (old client awaiting Phase 3), no hits in e2e fixtures or theme CSS/JS.
- **Validation method**: Repo-wide consumer grep (evaluator, categorised table).
- **Outcome**: In-repo: no live-page consumers of data-section-id/wrapper markup; out-of-repo consumers unknowable by design — release-note callout scheduled in Phase 5.

### Rows with Pending Status (Half-Satisfied at Phase 2)

**A5 (Global children need no anchors)**: Status remains Pending
- **Phase 2 half satisfied**: PHPUnit global-recursion `''` tests pass per generator handoff.
- **Disposition**: Phase 3 removal-scoping tests complete this row. Status remains Pending until Phase 3.

**A7 (Fallback acceptable)**: Status remains Pending
- **Phase 2 half satisfied**: Detection tests present; evaluator Scenario A observed functional fallback with warnings (unmarked templates wrap and warn correctly).
- **Disposition**: Phase 4's deliberate-unmarked check (agent-browser against deliberately unmarked widget) completes validation. Status remains Pending until Phase 4.

### Rows with No Phase 2 Evidence (Leave Pending)

- **A1** (Single-root templates norm): No row-closing evidence this task. Pending until Phase 3 Vitest multi-root cases + Phase 4 road test.
- **A3** (Temp-wrapper measurements usable): No row-closing evidence this task. Pending until Phase 4 road test with measuring widget.
- **A6** (Idempotency-marker pattern): No row-closing evidence this task. Pending until Phase 4 road test + docs review.
- **A8** (Global reference fragment usable): No row-closing evidence this task. Pending until Phase 3 direct exercise.
- **A9** (Value-asserting e2e fragment specs): No row-closing evidence this task. Pending until Phase 2/3 sequential Playwright re-runs.

## Deviations Recording

Generator reported four deviations (all justified; none recorded as task-level deviations):

1. **Added `callView()` seam** to `SectionRenderService` — necessary for testability (view() undefined in plugin-only PHPUnit bootstrap). Pre-approved pattern alignment: existing test suite already stubs `renderSectionInstance()` for the same reason; `callView()` extends discipline one layer down.

2. **`MassMigrationPreviewDialog.tsx:134` prose reference retained** — out-of-scope client file per task boundaries; editing a comment in untouched file felt inappropriate tradeoff against explicit boundary.

3. **Added assertions beyond literal text** (e.g., `<div data-section-id` absence checks in full-page/popup/fragment happy paths, `warnings`-key absence on marked-template happy path) — strengthens test coverage, does not change prescribed test set.

4. **No popup detection scan added** — task brief's Deliverable 3 names `renderFullPage` explicitly for detection; popup inherits marker-on-root correctness via same Blade partial + `isPreviewContext()` gate; spec (FR5, Testing Strategy) enumerates full-page detection only.

**Conclusion**: No deviations warrant task-index recording. All four align with pre-pinned design decisions or are out-of-scope/strengthening rather than departing from brief.

## Summary

✅ Task lpl-2-1 **PASSED**
- All seven files modified (PHP, Blade, tests) show correct anchor inversion implementation
- All 737 PHP + 2054 Vitest tests pass across both build profiles  
- All six browser scenarios (A.1–C) validate full/fragment/popup/live contracts
- Assumption Validation Log audit complete: 2 rows advanced (A4→Confirmed, A2→Refined), 5 rows advanced in phase boundaries, 0 deviations recorded
- Diagrams flagged outdated (refresh in lpl-5-1)
- Process reflection documents tool-friction patterns and avoids future mermaid-diagram skill confusion

**Next**: Phase 2 continues to lpl-2-2 (template marker migration).
