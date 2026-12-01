---
session_file: .context/praxis/specs/live-preview-lifecycle/progress/session-007.md
session_number: 7
commit_message: |
  [lpl-3-1]: feat - Set-based mutations + public lifecycle contract (sekInit/sekDestroy, sek:init/sek:destroy, post-load)
  
  Rewrote src/preview/preview.ts mutation core from single-element-per-id outerHTML
  swaps to set-based operations where a section is an ordered set of direct children
  of [data-sek-sections] carrying the section id. Implemented public theme-JS lifecycle
  contract: window.sekInit(container) and window.sekDestroy(container) hooks (optional,
  silent no-op if undefined), mirrored by bubbling sek:init/sek:destroy CustomEvents
  with detail.container. Container is a temporary wrapper (insert-side: wrap, innerHTML,
  init, unwrap via replaceWith(...childNodes); destroy-side: move outgoing elements into
  wrapper, destroy, remove wrapper). Batch ordering: all destroys while attached →
  all inserts → all inits/unwraps → reorder without lifecycle hooks. jQuery post-load
  rider fires once per batch via feature-detected window.jQuery. Tracked-id removal
  scoped to ids seeded from container children and grown from message payloads; unknown
  anchors never removed. Warnings array consumption via console.warn with [SEK Preview]
  prefix. Rewrote Vitest suite with multi-root cases, lifecycle-order assertions,
  tracked-id removal scoping, fallback-fragment handling, post-load, warnings, and
  reorder identity preservation. Updated MassMigrationPreviewDialog fixtures.
  
  Iteration-2 deviation (pre-approved 2026-07-16): Amended surface to allow usePreview.ts
  and usePreview.test.ts id-keyed dirty-tracking fix. Evaluator's iter-1 browser check
  found drag-reorder caused unexpected lifecycle hooks due to upstream array-index-based
  dirty-tracking (out of iter-1 scope). Iter-2 replaced index-based selection with
  id-keyed baseline: previousValuesByIdRef Map seeded on initial ready, reseeded on
  reload, compared and rebuilt per sendUpdate via sectionValuesEqual (=== fast path +
  JSON.stringify fallback). Reorder-only batches now produce empty sections array,
  allowing preview.ts's already-tested reorder-only path (zero hooks) to execute. All
  gates green by iter-2 including critical drag-reorder re-check.
  
  Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>

task_status_intent_received:
  status: passed
  failure_count: 1
  reason: ""

task_status_change:
  from: pending
  to: passed

phase_completed: null

deviations_recorded:
  - description: "Iteration-2 surface amendment: authorized usePreview.ts + usePreview.test.ts changes for id-keyed dirty-tracking fix"
    type: requirement_change
    pre_approved: true
    budget_counted: true
    notes: "Evaluator's iter-1 browser finding: drag-reorder caused lifecycle hooks to fire when zero were expected. Root cause was usePreview.ts array-index-based dirty-tracking flagging both swapped endpoints as 'dirty' due to position shift, regardless of content equality. Human approved amendment (2026-07-16) to allow id-keyed dirty-tracking fix in usePreview.ts/usePreview.test.ts to remedy the finding. Iter-2 generator implemented comparison per-section-id against previous values held for that id; reorder-only batches now produce empty sections array, enabling preview.ts's already-tested reorder-only path."

diagram_updates:
  diagrams_checked: 1
  diagrams_affected: 1
  actions:
    - path: .context/praxis/diagrams/preview/live-update-cycle.md
      action: flagged_outdated
      reason: "Updated outdated-reason changelog entry to reference both lpl-2-1 (fragment wrapper removed, detection-with-fallback + warnings payload) and lpl-3-1 (set-based mutations, tracked-id removal, sekInit/sekDestroy lifecycle batches); refresh scheduled in lpl-5-1"

audit_summary: null

avl_audit_notes: |
  Assumption Validation Log audit per Step 3a:
  
  **A1** (Single-root norm; multi-root via marker-on-each-root + set-based ops):
  - Current Status: remains Pending (no change per prompt mechanical rule)
  - Phase 3 Vitest multi-root cases PASSED (update/remove/reorder/scroll against 2–3-root groups, lifecycle-order assertions, tracked-id removal scoping, fallback-fragment handling)
  - Phase 4 road test still pending
  - Disposition: Phase 3 half satisfied; status remains Pending until Phase 4 road test
  
  **A2** (No live-site consumers of data-section-id/wrapper markup):
  - Current Status: Refined (set in lpl-2-1, no new evidence this task)
  - Disposition: No row-closing evidence this task
  
  **A3** (Temp-wrapper layout measurements usable during sekInit):
  - Current Status: Pending (no change)
  - Disposition: No row-closing evidence this task; Phase 4 road test pending
  
  **A4** (Popup mode emitting anchors is harmless):
  - Current Status: Confirmed (set in lpl-2-1, no new evidence this task)
  - Disposition: No row-closing evidence this task
  
  **A5** (Global children need no anchors; $sekAttr='' in recursion closes the hazard):
  - Condition check: evaluator Vitest gate passed (YES, all 2076 tests passed) AND generator lists tracked-id removal-scoping tests (YES, describe block added covering late-added container-child anchor and nested anchor survival)
  - Action: EDITED row Current Status → Confirmed, Validated When → Phase 2 (lpl-2-1) + Phase 3 (lpl-3-1), Validation Method → "PHPUnit ''‐recursion tests (lpl-2-1) + Vitest tracked-id removal scoping (lpl-3-1)", Outcome → "Resolved global children carry no anchors per lpl-2-1's $sekAttr='' threading contract; client removes only tracked ids per lpl-3-1's seeded-and-grown Set logic, making the removal hazard structurally impossible. Both late-added container-child anchors and nested anchors within section markup survive removal-heavy batches (lpl-3-1 test coverage)."
  - Verified via git diff: non-empty hunk confirmed
  
  **A6** (Idempotency-marker pattern suffices for double-invocation):
  - Current Status: Pending (no change)
  - Disposition: No row-closing evidence this task; Phase 4 road test + docs review pending
  
  **A7** (Wrapper-div fallback is acceptable degraded mode for unmarked templates):
  - Current Status: Pending (no change)
  - Disposition: No row-closing evidence this task; Phase 2 detection tests + Phase 4 deliberate-unmarked check pending
  
  **A8** (Editing a global reference produces a usable fragment today):
  - Current Status: Pending (no change)
  - Disposition: No row-closing evidence this task; Phase 3 direct exercise and three-outcome recording task (lpl-3-2) still pending
  
  **A9** (Value-asserting e2e fragment specs survive the shape change without edits):
  - Condition check: evaluator Playwright re-run of spot-check-live-preview-fragment-update.spec.ts passed WITHOUT spec edits (YES, 2 passed, unedited, 9.5s, exit 0)
  - Action: EDITED row Current Status → Confirmed, Validated When → Phase 2 (lpl-2-2) + Phase 3 (lpl-3-1), Validation Method → "Sequential Playwright re-runs: all four value-asserting fragment specs in lpl-2-2 (free kitchen-sink, premium kitchen-sink, mass-migration-admin, spot-check-live-preview); postMessage spot-check re-run in lpl-3-1", Outcome → "All specs passed unedited across both phases. lpl-2-2 evaluated all four with lpl-2's server-side anchor-inversion contract (thread $sekAttr on template roots, remove wrapper divs, migration of section blades); lpl-3-1 re-confirmed spot-check with lpl-3's client-side lifecycle contract (set-based mutations, wrapper-container temp lifecycle, CustomEvents). No spec assertions required changes."
  - Verified via git diff: non-empty hunk confirmed
---

## Summary

The lpl-3-1 task was completed in two iterations. Iteration-1 delivered the core set-based mutation model and lifecycle contract implementation in preview.ts with comprehensive test rewrites. The evaluator identified a drag-reorder lifecycle failure caused by upstream dirty-tracking in usePreview.ts (out of iter-1 scope). The human approved a surface amendment allowing iter-2 to fix the dirty-tracking via an id-keyed baseline comparison. Iteration-2 passed all gates including the critical drag-reorder re-check.

**Key deliverables shipped:**
- Set-based mutation model: sections as ordered sets of direct children of [data-sek-sections]
- Lifecycle contract: `window.sekInit`/`sekDestroy` hooks (optional) + `sek:init`/`sek:destroy` CustomEvents (bubbling, detail.container)
- Lifecycle batching: destroy → insert → init → reorder (no hooks on reorder-only)
- Tracked-id removal: seeded from container children, grown from message payloads, removal only targets tracked-and-absent ids
- Temporary wrapper mechanics: insert/unwrap via replaceWith(...childNodes), destroy/move/remove
- jQuery post-load rider: feature-detected, fires once per batch with mutations
- Warnings consumption: console.warn with [SEK Preview] prefix
- Comprehensive Vitest rewrites: multi-root cases, lifecycle-order assertions, tracked-id removal scoping, fallback-fragment handling, post-load, warnings, reorder identity preservation

**Assumption Validation Log updates:**
- A5 (Global children removal hazard): CONFIRMED — client removes only tracked ids, making removal hazard structurally impossible
- A9 (Value-asserting e2e specs survival): CONFIRMED — all specs passed unedited across lpl-2-2 (server contract) and lpl-3-1 (client contract)
- A1, A3, A6, A7, A8: remain Pending (Phase 4 road test and lpl-3-2 still pending)

**Deviation recorded:**
- Iteration-2 surface amendment (pre-approved 2026-07-16): usePreview.ts + usePreview.test.ts id-keyed dirty-tracking fix to remedy evaluator's iter-1 browser finding (drag-reorder lifecycle hooks). Budget-counted as 1.

---
