# Documentation — ds-4-2: First capture pass against both showcase stacks

**Task ID:** ds-4-2  
**Complexity:** 4hr  
**Session Type:** deviation (first end-to-end capture pass surfaces environment friction and deferred shots)

## Summary

Documented the first full screenshot capture pass for the SEK docs site. The generator brought up both docker showcase stacks (free and premium) via `agent-browser` in the main conversation thread, seeded the "Fieldwork" demo, and captured 21 of 23 manifest entries. Two shots were explicitly deferred (`editor-inactive-fields-panel`, `premium-global-sections-list`), and one data gap was discovered in the premium usage index.

The evaluator ran two iterations: iteration 1 identified a High tier-discipline violation (the deferral reason for `premium-global-sections-list` named specific gating configuration and implementation). The generator fixed the prose to product-tier-label-only language (surface name and reachability only), and the evaluator re-ran and passed on iteration 2.

## Files Written

- 21 new PNGs in `docs-site/src/assets/screenshots/` (one per captured manifest entry)
- `handoffs/validation-evidence.md` — road-test evidence log with determinism set, viewport, navigation, output path per capture
- `handoffs/generator-result-1.md` — what was implemented and deviations (iteration 1)
- `handoffs/generator-result-2.md` — iteration-2 fix (prose cleanup, no re-runs)
- `handoffs/process-reflection-generator.md` — tool-call friction reflection
- `handoffs/evaluator-result-1.md` — Phase S (structural), Phase Br (browser road-test), Phase Q (qualitative), finding High tier-discipline leak
- `handoffs/evaluator-result-2.md` — iteration 2, finding resolved, overall passed

## Deviations from Plan

The plan called for a first capture pass exercising both stacks end-to-end with reduced-motion determinism. The actual result matched that scope and produced 21 clean non-zero PNGs. Three deviations were recorded:

1. **Data gap — premium usage index.** The premium usage-detection surfaces (`premium-section-usage-list` and `premium-mass-migration-admin`) were captured correctly but carry an empty data region. Querying `GET /wp-json/sek/v1/usage/sections-ranked` returns `{"sections":[]}` despite the indexer rebuild returning 200 and `"complete":true`. The seeded showcase's post `_sek_data` carries no usage-rankable sections, so the surfaces are first-pass-correct (empty state, not UI bug) but unpopulated. This is a real finding worth follow-up: the usage-detection format may not match showcase data structure. Captured as pre-approved: false, budget_counted: true (runtime finding).

2. **Deferred — editor-inactive-fields-panel.** The seeded demo has no orphaned/lost values in the page editor, so the Inactive Fields panel never appears. Manufacturing them would require a committed section-config fixture edit (disallowed per fixture-isolation lesson) or injecting malformed JSON directly into the source view (attempted; React reverted the change). A later top-up pass needs the importer to seed a section with a deliberately orphaned value, or needs a dedicated test-fixture showcase. Deferred: pre-approved: true (deferral sanctioned by task's Deferred-shots clause), budget_counted: false.

3. **Deferred — premium-global-sections-list.** The Global Sections admin page is not available in the current seeded premium showcase: it does not appear in the Config Editor submenu and its URL returns "Sorry, you are not allowed to access this page." (HTTP-level error a user would see). The error-page PNG was deleted, not left masquerading as a successful shot. A later pass needs a premium showcase seeded so the Global Sections list page is reachable and populated. Deferred: pre_approved: true (deferral sanctioned), budget_counted: false.

## Evaluator Iteration Cycle

**Iteration 1 (passed with finding):** Evaluator identified a High tier-discipline violation in the deferral reason prose. The `premium-global-sections-list` deferral named the specific gating config file (`global.yaml`) and the specific gating implementation (`AdminPages::registerMenu()`, `$globalConfig !== null`), violating the generator's own prompt constraint ("do NOT annotate ... the evidence log with build flags, feature-flag groups, global.yaml gating, cross-plugin mechanics, or a licensing layer"). The mechanical sweep this task itself prescribed (`rg -in 'build-profile|feature.flag|global\.yaml|licen|activation|cross-plugin'`) returned 3 hits, not the required zero-match clean exit.

**Iteration 2 (passed):** The generator rewrote the deferral reason to state only that the Global Sections admin page is not available/reachable in the seeded premium showcase (does not appear in the submenu; its URL returns "not allowed") and that a later pass needs a showcase seeded so the page is reachable and populated — WITHOUT naming any gating config file, registration mechanism, gate condition, or licensing layer. The re-run sweep returned zero matches (exit 1), clean. No PNGs were re-run; the fix was documentation-only.

## Lessons Applied

- **live-user-reproductions-belong-to-agent-browser-not-playwright:** The entire 21-capture pass was driven with `agent-browser` against the two live stacks; no Playwright spec was authored. Evidence: 21 PNGs via `agent-browser screenshot`, determinism set with `agent-browser set media reduced-motion`, interaction via snapshot/eval.

- **fixture-isolation-for-round-trip-tests (browser clause):** No committed showcase-theme fixture (`site/web/app/themes/starterkit-classic/**` or `starterkit/**`) was edited to stage any shot. All state changes were client-side editor interactions (headline edit, post re-selection, synthetic drag, remove→cancel), each reverted or discarded unsaved before reload.

- **test-failures-never-out-of-scope:** The two premium data gaps and the broken `make npm` build were logged as deviations and findings rather than swept under the rug or passed through silently.

## Assumption Validation Log

The spec at `.context/praxis/specs/docs-site/spec.md` was read and the Assumption Validation Log section confirmed present. No AVL rows are scoped to close in ds-4-2 — the capture pass exercises the docker + agent-browser recipe end to end (spec § How We'll Learn), but that learning is not tracked as an AVL row closure (A1 is ds-3-1's; A2/A3/A5 are other-phase; A4 is the getting-started reproduction owned by ds-5-1). AVL rows reviewed, no changes recorded this phase.

## Coordination Notes

Two deferred captures are carry-forwards for a later top-up pass (SUPERSEDED at ds-9-1: the phase-9 consistency sweep re-carried this deferral as a canonical live `[ds-9-1 → capture-top-up]` token in `session-023.md`; this ds-4-2 token is retained for provenance but is no longer the live ledger entry):

```
COORDINATION-NOTE (superseded: ds-9-1): [ds-4-2] docs-site/src/assets/screenshots/manifest.yaml — editor-inactive-fields-panel and premium-global-sections-list (deferred: requires manufactured/seeded data not available in current showcase passes; documented in progress session and generator/evaluator handoffs)
```

Premium usage-index data gap carries forward (SUPERSEDED at ds-9-1: re-carried as a canonical live `[ds-9-1 → capture-top-up]` token in `session-023.md`; this ds-4-2 token is retained for provenance only):

```
COORDINATION-NOTE (superseded: ds-9-1): [ds-4-2] site/web/app/plugins/sek/src/UsageIndexer.php — usage-detection format vs showcase `_sek_data` structure mismatch (deferred: usage scanner returns zero rows for seeded page; surfaces are usable as empty-state captures but populated-data states are deferred to top-up pass with real usage data)
```

The cosmetic PHP-deprecation banner on the wp-admin captures carries forward as a re-capture item (registered by ds-4-review review-fix, review finding L2 — the observation was recorded in the validation-evidence environment note but not tracked as a carry-forward at ds-4-2 close; SUPERSEDED at ds-9-1: re-carried as a canonical live `[ds-9-1 → capture-top-up]` token in `session-023.md`; this ds-4-2 token is retained for provenance only):

```
COORDINATION-NOTE (superseded: ds-9-1): [ds-4-2] docs-site/src/assets/screenshots/*.png (wp-admin surfaces, both stacks) — ~17 admin captures carry a cosmetic PHP 8 `Deprecated:` notice banner at the top of the frame from `WP_DEBUG_DISPLAY` being on in the dev Bedrock env, not an SEK bug (deferred to ds-9-1: production-quality re-shoot of the admin surfaces with `WP_DEBUG_DISPLAY=false`; first-pass images remain usable, cosmetic only)
```

## Diagrams

The task's `diagrams` array is empty (the plan named an optional capture-pipeline diagram as assignable-not-required; it was not assigned). No diagram evaluation performed.
