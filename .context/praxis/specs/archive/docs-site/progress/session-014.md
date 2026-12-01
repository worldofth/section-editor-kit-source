# Phase 4 Review — screenshot manifest + capture

## Summary

Phase 4 review examined the screenshot manifest schema and the first end-to-end capture pass. The review verdict was APPROVE with remediation required: one Medium finding (M1, a capture-time recipe discrepancy left un-reconciled), two Low findings (L1, stale manifest header; L2, untracked cosmetic blemish). All three findings were remediated in-place by the review-fix step. The phase is now clean; all load-bearing contracts (manifest parses, recipe leads with determinism guards, two-way reconciliation confirms 21/2/0 PNG split, zero fixture edits) hold under independent verification.

## Review Findings

**Critical**: None.

**High**: None.

**Medium**:

- **M1 — Capture-time recipe discrepancy not carried forward via the coordination-note register.** The `config-editor-field-tabs-content-options` manifest record carried a `source.url` that was inert (opened the section list, not the field editor). The correct URL was discovered at capture time and recorded as free prose ("ACTION FOR ds-4-1") in the validation evidence log, but no `COORDINATION-NOTE (open)` carried the correction forward after ds-4-1 closed. Additionally, several `source.selector` values drifted from the actual capture method (agent-browser has no CSS-selector scoping; the two premium `#sek-…` selectors and several editor-detail entries recorded `full` that were taken as viewport/full-page shots). The manifest therefore shipped a URL and selector values that did not reproduce their own captured shots — a direct degradation of the "every capture is reproducible from its recorded recipe" thesis. **Dispositioned**: FIXED — the URL was corrected to the field-editor URL actually used; the two premium CSS-selector values were set to `full` with an inline comment noting the tool constraint; the editor-detail `full` entries were verified to describe actual full-page/viewport captures and left as-is.

**Low**:

- **L1 — Manifest header comment is stale.** The ds-4-1 header comment (written before capture) still read "This is a DRAFT manifest… No images have been captured yet." After ds-4-2, 21 of 23 images exist. The comment now misleads a reader. **Dispositioned**: FIXED — header refreshed to state that ds-4-2 has run the first capture pass, with counts (21 captured, 2 deferred) and a pointer to the evidence log.

- **L2 — PHP-deprecation banner carry-forward not registered.** The validation evidence log noted that every wp-admin capture carries 2–3 PHP 8 `Deprecated:` notices from `WP_DEBUG_DISPLAY` being on in the dev Bedrock env (not an SEK bug), and flagged a production-quality re-capture with `WP_DEBUG_DISPLAY=false`. This observation was not registered as a tracked deviation or `COORDINATION-NOTE (open)`, so ds-9-1 had no register entry prompting a production re-shoot. Cosmetic only; the first-pass images remain usable. **Dispositioned**: FIXED — added a `COORDINATION-NOTE (open)` to the ds-4-2 progress session, tracking the production re-capture as a deferred carry-forward to ds-9-1.

## Human Decisions

**Decision 1 — Code Findings**: REQUEST_CHANGES ("fix all"). Remediate all three findings (M1, L1, L2) now rather than carry to ds-9-1.

**Decision 2 — Lessons**: APPROVE. Add the new lesson `capture-evidence-verified-not-re-run-for-asset-gates` (weight 2, category `testing`) per the review's Section 2 candidate.

**Decision 3 — Template Catalogue**: APPROVE both recommendations:
- Rec 1: Add a "PNG / captured-asset deliverables" adaptation subsection to `templates/evaluator/prompt-markdown-with-browser-roadtest.md` documenting the two-way reconciliation, non-zero-size check, VERIFY-not-re-run discipline, and Phase P/Behavioural-S marked N/A.
- Rec 2: Extend `templates/documentation/deviation.md`'s coordination-note register to require a `COORDINATION-NOTE (open)` with a named owner for any recipe/source discrepancy surfaced-but-not-applied.

## Remediation Applied

The review-fix step applied all three code findings and both approved template changes inline.

**Manifest YAML (`docs-site/src/assets/screenshots/manifest.yaml`):**
- **M1 URL fix**: `config-editor-field-tabs-content-options` `source.url` corrected from the inert `…/admin.php?page=sek-config&section=hero` to the field-editor URL actually used at capture time: `https://free.sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-config-edit&type=section&path=hero.yaml` (per validation-evidence.md:54-65, free stack).
- **M1 selector reconciliation**: The two premium entries whose `source.selector` was a CSS selector the tool cannot honour were set to `full` with an inline comment noting the agent-browser constraint (full-page/viewport only, cannot scope to a CSS selector). The editor-detail entries recorded as `selector: full` that were taken as viewport/full-page frames were verified to have that property correctly stated and left unchanged.
- **L1 stale header**: Manifest header comment refreshed from "DRAFT… No images captured yet" to state that ds-4-2 has run the first capture pass: 21 of 23 records have a captured non-empty PNG; 2 are deferred-and-logged (editor-inactive-fields-panel, premium-global-sections-list), with a pointer to the ds-4-2 validation-evidence log and progress session-013.

**Progress session (`.context/praxis/specs/docs-site/progress/session-013.md`):**
- **L2 carry-forward**: Added a new `COORDINATION-NOTE (open)` entry to the ds-4-2 Coordination Notes register, tracking the production-quality re-capture of the ~17 wp-admin surfaces with `WP_DEBUG_DISPLAY=false`, deferred to ds-9-1. A surrounding prose sentence records that the note was registered by ds-4-review review-fix (finding L2), since the observation existed only as an environment note in the evidence log.

**Lesson (`.context/praxis/lessons/capture-evidence-verified-not-re-run-for-asset-gates.md`):**
- New lesson authored with category `testing`, weight 2. Captures the discipline that when a capture-asset task's deliverable is a set of PNGs rather than code, the browser gate is the generator's recorded road-test evidence that the evaluator and reviewer VERIFY — determinism recorded, two-way manifest↔on-disk reconciliation, deferred shots logged — not a re-run.

**Lesson index (`.context/praxis/lessons/index.yaml`):**
- `total_lessons` incremented 79 → 80.
- New entry appended with id `capture-evidence-verified-not-re-run-for-asset-gates`, weight 2, category testing.

**Template 1 (`templates/evaluator/prompt-markdown-with-browser-roadtest.md`):**
- Added new `## Adaptation: PNG / captured-asset deliverables` subsection codifying the ds-4-2 adaptation: Phase Br becomes a two-way capture-manifest reconcile (every record → present asset or logged deferral; every asset → a record; non-zero-size check to catch silent `--full-page`/repo-relative write failures; determinism + deferred logging confirmed), VERIFY-not-re-run; Phase P and Phase Behavioural-S marked N/A with a one-line rationale rather than dropped. Cross-references the new lesson.

**Template 2 (`templates/documentation/deviation.md`):**
- Extended the Step 3b coordination-note register with a new `#### Capture-time recipe / source discrepancy surfaced-but-not-applied` subsection requiring a `COORDINATION-NOTE (open):` with a **named owner** for any recipe/source discrepancy a capture task surfaces at runtime but deliberately does not apply. Symmetric with the deferred-shot carry-forward, with a fixed marker format and the M1 worked example so the reconciliation cannot be filed as free prose against a closed task.

## Validation Results

All reconciliations and mechanical gates re-ran green after remediation:

- **Manifest YAML parse**: PASS (23 records, six fields each, all unique ids, `reducedMotion: true` on every record).
- **Two-way PNG reconciliation**: 23 records → 21 present non-empty PNGs + 2 explicitly deferred-and-logged; 21 on-disk PNGs → all mapped to a record; zero orphan images; zero unexpected-missing.
- **Non-zero-size check**: No 0-byte PNGs; guards the silent `--full-page`/repo-relative write failure.
- **Tier-leakage grep** (`build-profile|feature.flag|global\.yaml|licen|activation|cross-plugin`) over manifest + validation-evidence.md: zero hits (clean).
- **Lessons index parse**: PASS (`total_lessons: 80` == 80 actual entries).
- **No PNGs edited**: No re-capture was needed; the deliverable is correct; only recorded recipe-metadata and bookkeeping changed.

## Appendix A — Capture-Reproducibility Verification

Independent verification run at documentation time (not a re-capture; docker/agent-browser not required).

**A.1 Manifest parses + record completeness — PASS.** All 23 records carry six fields (id, description, source{url, viewport, selector, reducedMotion}, path, consumedBy); every `source.reducedMotion` is `true`; ids are unique.

**A.2 Two-way reconciliation — PASS.** 21 PNGs on disk, 23 manifest ids. Every manifest id maps to either a present non-empty PNG or an explicitly deferred-and-logged entry (editor-inactive-fields-panel, premium-global-sections-list). Every on-disk PNG maps back to a manifest id. Zero orphan images.

**A.3 Determinism evidence + recipe match — PASS.** `validation-evidence.md:11-16` records `agent-browser set media reduced-motion` + `set viewport 1920 1080` at session start, re-confirmed after each `close` — covers every capture in both stacks. Sampled records confirm source URLs match the evidence log. **After M1 fix:** `config-editor-field-tabs-content-options` now matches the field-editor URL that was actually captured.

**A.4 Deferred-shot disposition — all open notes carried forward.** The two deferred shots (editor-inactive-fields-panel, premium-global-sections-list) are re-approved as ds-9-1 top-up carry-forwards with concrete requirements. Both appear in the Coordination Notes register.

**A.5 Tier-discipline sweep — clean.** No leaked tier-mechanics explanations. Only the RECIPE.md guardrail text itself mentions mechanics.

**A.6 git status / tool discipline — PASS.** All commits clean. ds-4-1 and ds-4-2 phase commits touch only the manifest, recipe, 21 PNGs, handoffs, progress sessions, and index bookkeeping. No `*.spec.ts` anywhere in the phase (agent-browser, not Playwright). No committed edit under showcase theme fixtures. Manifest + PNGs live outside the routed content collection.

**Assumption Validation Log — reviewed, no row changes.** Phase 4 closes no AVL row. A1 (field-reference generation) is ds-3-1's. A4 (getting-started reproduces against `starterkit-classic`) is ds-5-1's. session-013.md explicitly states no AVL rows are scoped to close in ds-4-2; no over-claim.

## Coordination Notes Carried Forward (Residual, Still Open)

All three residual notes remain open for ds-9-1:
- **Editor inactive-fields panel deferred**: Seeded demo has no orphaned values; manufacturing them requires fixture edit (disallowed) or JSON validation defeat. Top-up needs importer to seed orphaned value or dedicated test-fixture showcase.
- **Premium global-sections list deferred**: Global Sections page not reachable in current seeded premium showcase; 404 error page PNG was deleted. Top-up needs premium showcase seeded so Global Sections list page is reachable and populated.
- **UsageIndexer.php mismatch**: Premium usage surfaces captured correctly but carry empty data. Usage-detection format may not match showcase `_sek_data` structure. Plugin-side investigation or ds-9-1 top-up.

(The PHP-deprecation-banner re-capture and the M1/L1 fixes are now closed in the manifest and progress session; they do not carry forward as open notes.)

## Lessons Applied

No lessons were prescribed for the review-fix step itself (the review-fix step applies lessons to its source work, not to the documentation). The review-fix step applied these decisions:
- Decision 2: Added the new lesson `capture-evidence-verified-not-re-run-for-asset-gates`.
- Decision 3: Applied both template recommendations inline during remediation.

## Follow-On Observations

The template-catalogue recommendations (Section 3 of the review) close a process gap that produced M1. The recovery mechanism (the coordination-note register's recipe-reconciliation carry-forward) is now in place, so similar cross-scope corrections in future capture-asset tasks (ds-9-1, etc.) will not silently fall through. The new lesson codifies the discipline for downstream tasks that inherit the same PNG-asset capture pattern.

Re-review recommended (light). All Decision-1 findings are fixed in-place, the Decision-2 lesson and Decision-3 template edits are applied, and every mechanical gate re-ran green.
