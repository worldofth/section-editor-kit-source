# Human Decision — ds-4-review (Phase 4)

Recorded from the main-thread decision gate. Review verdict was APPROVE with findings;
the human elected to remediate all findings now rather than carry them to ds-9-1.

## Decision 1 — Code Findings: REQUEST_CHANGES ("fix all")

Fix every finding, all severities, in a review-fix pass:
- **M1** — `manifest.yaml:283`: correct `config-editor-field-tabs-content-options`
  `source.url` to the field-editor URL used at capture time
  (`…/admin.php?page=sek-config-edit&type=section&path=hero.yaml`, free stack); and
  reconcile the drifted `selector` values against what was actually captured
  (per `validation-evidence.md`): the two premium `#sek-…` selectors and the editor-detail
  entries recorded as `selector: full` that were taken as focused viewport / full-page shots
  the tool captured — set to `full` where a full-page shot was taken, or note the
  tool-cannot-scope constraint inline so `source.selector` describes the real capture.
- **L1** — `manifest.yaml:17-23`: refresh the stale "DRAFT… no images captured yet" header
  (note 21 captured + 2 deferred).
- **L2** — register the PHP-deprecation-banner production re-capture as a tracked
  carry-forward (deviation / `COORDINATION-NOTE (open)`) so ds-9-1 re-shoots the admin
  surfaces cleanly with `WP_DEBUG_DISPLAY=false`.

No re-capture is required for any of these — the PNGs are correct; only recorded
recipe-metadata and bookkeeping change. So review-fix may run as a dispatched subagent
(no main-thread agent-browser needed). The two deferred-and-logged shots
(editor-inactive-fields-panel, premium-global-sections-list) are NOT findings and are not
scoped into review-fix.

Routing: Decision 1 REQUEST_CHANGES → **review-fix runs**.

## Decision 2 — Lessons: APPROVE

Add the new lesson `capture-evidence-verified-not-re-run-for-asset-gates` (weight 2,
category `testing`) per Section 2. No weight changes / rewrites / deprecations / merges.

## Decision 3 — Template Catalogue: APPROVE (both)

- **Rec 1**: add a "PNG / captured-asset deliverables" adaptation subsection to
  `templates/evaluator/prompt-markdown-with-browser-roadtest.md` (two-way reconcile,
  non-zero-size check, VERIFY-not-re-run, Phase P / Behavioural-S marked N/A).
- **Rec 2**: extend `templates/documentation/deviation.md`'s coordination-note register
  (and the capture-pass generator brief) to require a `COORDINATION-NOTE (open)` for any
  recipe/source discrepancy surfaced-but-not-applied.

review-fix applies the Decision 2 lesson-index edit and the Decision 3 template edits inline
alongside the Decision 1 remediation.
