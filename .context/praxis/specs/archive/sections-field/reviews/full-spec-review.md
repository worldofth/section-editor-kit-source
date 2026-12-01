# Full Spec Review: sections-field

**Reviewer**: Claude Opus 4.6
**Date**: 2026-03-13
**Scope**: Complete spec — 12 phases, 43 tasks, 73 commits, 80 files changed

## Executive Summary

The sections-field spec inverts the editor's data model from a hardcoded `Section[]` root to a `Record<string, Field>` values record, enabling content types with page-level settings alongside section lists. The implementation is **production-quality** — architecturally sound, well-tested, and thoroughly reviewed at each phase.

**Verdict: COMPLETE — ready to mark as finished.**

---

## By the Numbers

| Metric | Value |
|--------|-------|
| Phases | 12 (9 planned + 3 emergent) |
| Tasks | 43/43 passed |
| Commits | 48 task commits + 9 review fix commits + 16 housekeeping |
| Lines changed | +7,714 / -2,340 across 80 files |
| Test lines | +4,875 / -1,090 across 33 test files |
| Test count | 1,441 tests in 88 files (all passing) |
| Deviations | 16 (budget was ~9 for 43 tasks) |
| Reviews | 12 phase reviews + 1 second-pass review |
| Browser tests | 4 sessions (sf-9-5, sf-10-3, sf-10-4, sf-11-4, sf-12-6) |
| Review findings fixed | 2 critical, 4 high, ~20 medium, ~25 low |

---

## Architecture Assessment

### The Core Inversion

The central architectural decision — treating the editor shell as structurally equivalent to a section — is validated. Both levels share:
- `Record<string, Field>` values shape
- `reconcileFields()` for field alignment
- `FieldRenderer` for UI
- Path-based validation and subscriptions
- Lost values tracking

This symmetry eliminated an entire class of special-case code and made tabs-at-root, page-level settings, and multiple section lists natural consequences of the design rather than bolted-on features.

### Key Design Decisions That Worked

1. **`walkSectionArrays` visitor pattern** (Phase 12) — Centralizing recursive traversal into one function eliminated the flat-iteration bug class across `countSections`, `extractSections`, `usePreview.sendUpdate`, `HiddenInput.computeDiff`, and `countLostValues`.

2. **`buildAffectedPath` heuristic** (Phase 12) — The "first string followed by a number" rule for identifying section fields in paths is simple, correct for the data model, and well-documented with its assumptions.

3. **Feature flag architecture** (`__FEATURE_LIVE_PREVIEW__`) — Compile-time dead code elimination means the free build tree-shakes all preview code. The pattern follows existing `__FEATURE_FIELD_*__` conventions cleanly.

4. **Idempotent `initPreview()`** (Phase 12) — The `window.__wcePreviewCleanup` pattern solved a subtle ES module caching bug that would have been very hard to debug in production.

5. **`SectionRenderer::getData()`** (Phase 11) — Replacing 7 extraction methods with a single raw-data accessor moved structural knowledge into Blade templates where it belongs, making the PHP layer a thin passthrough.

### Deviation Analysis

16 deviations against a budget of ~9 — nearly double. This is explained by the spec's broad scope (touching nearly every system in the editor). The deviations fall into clear categories:

**Design adjustments (7)**: sf-1-1 (kept `sections` alongside `fields` temporarily), sf-2-3 (wrap/unwrap bridge), sf-3-2 (serialized path strings), sf-4-2 (special-case dispatch), sf-7-1 (set preview:true in loadDevConfigs), sf-12-3 (root-level handles), sf-12-6 (ES module caching fix)

**Already done (3)**: sf-9-2 (config already migrated), sf-9-4 (tests already migrated), sf-7-2 (multi-field already supported)

**Scope expansion (4)**: sf-5-3 (allSectionConfigs extraction), sf-8-2 (SectionRenderer meta key), sf-8-3 (duck-typing isSectionArray), sf-11-1 (PreviewControllerTest update)

**Bug discovery (2)**: sf-10-2 (findSectionConfigByPath rewrite), sf-12-6 (ES module caching)

None of the deviations indicate planning failures — they're the normal consequence of a 43-task spec touching 80 files. The emergent phases (10, 11, 12) were proper responses to integration issues discovered during browser testing.

### Emergent Phases

The original plan had 9 phases. Three more emerged during execution:

- **Phase 10** (WordPress Integration Testing): Discovered that `extractSectionConfigs` and `findSectionConfigByPath` didn't recurse into tabs fields. Fixed and browser-tested.
- **Phase 11** (PHP Simplification): SectionRenderer's duck-typing extraction layer was identified as unnecessary complexity. Replaced with `getData()` passthrough.
- **Phase 12** (Live Preview Nested Path Fix): Preview system's flat iteration assumed sections at top level. Fixed with recursive walkers, and discovered the ES module caching bug during browser testing.

All three phases represent genuine bugs that would have been caught in production. The spec's review-driven process caught them during development instead.

---

## Code Quality

### Strengths

**Type safety**: Discriminated unions throughout (`SectionConfigField` with 36 variants), proper type guards (`isSectionArray`, `isTabsValue`), and compile-time feature flag narrowing.

**Immutability**: All state mutations through Immer with `produceWithPatches`. Undo/redo via patch application. The `lastNotifiedPatchesRef` dedup guard handles React StrictMode double-invocation correctly.

**Separation of concerns**: Data layer (`sectionsDataLayer`) is pure functions. State management (`EditorStateContext`) is React wiring. Preview (`usePreview`) is a consumer. PHP (`SectionRenderer`) is a thin passthrough. Each layer is independently testable.

**Security**: PHP layer has nonce verification, capability checks, JSON validation, and template path whitelisting (`blocks.` and `sections.` prefixes). No SQL injection vectors. Frontend uses `postMessage` origin validation.

**Test coverage**: 63% of lines changed are test code (+4,875 test lines vs +7,714 total). Tests cover root and nested paths, multiple sections fields, tabs, undo/redo, reconciliation with lost values, and preview dirty tracking.

### Remaining Issues

**2 lint warnings** in `src/hooks/usePreview.ts` (lines 200, 213): eslint reports the `react-hooks/set-state-in-effect` and `react-hooks/exhaustive-deps` directives as unused, but removing them causes errors. This is a known conflict between eslint's `reportUnusedDisableDirectives` and the React compiler plugin — the directives suppress real rules but the "unused" check doesn't see them firing. Not a code issue.

**Tab reconciliation dotted-prefix convention**: `reconcileFields` uses `field.handle.tab.fieldKey` as intermediate keys during tab reconciliation. This works but the convention is only documented in code comments, not in any architecture document.

**No config lookup caching**: `findSectionConfigByHandle` and `findFieldConfigByPath` do linear searches on each call. Acceptable for current config sizes but would become a concern with very large configs.

---

## Process Assessment

### What Worked

- **Bottom-up phasing**: Types → data layer → state → UI → validation → preview → PHP. Each phase built on a stable foundation.
- **Per-phase reviews**: 12 reviews caught 2 critical, 4 high, and ~45 medium/low findings before they compounded.
- **Parallel worktree execution**: Independent tasks ran in parallel (sf-12-1 + sf-12-4, sf-12-2 + sf-12-3) with atomic commits and sequential rebasing.
- **Browser testing at integration boundaries**: 5 browser test sessions caught real bugs (config recursion, preview lifecycle, ES module caching) that unit tests couldn't.
- **Deviation tracking**: All 16 deviations documented in progress sessions with rationale.

### What Could Improve

- **Deviation budget was too low**: 9 for a 43-task spec touching 80 files was optimistic. ~16 (actual) is more realistic for this scope.
- **Emergent phases could have been anticipated**: Phase 10's tab recursion bugs and Phase 12's flat-iteration bugs were the same class of issue. A single "nested structure audit" phase after Phase 9 might have caught both.
- **Review finding severity was sometimes miscalibrated**: Phase 12's M3 (unused eslint directives) turned out to be a false positive — the directives are needed.

---

## Spec Fulfillment

### Acceptance Criteria Check

| Criterion | Status | Validated |
|-----------|--------|-----------|
| Content type YAML with `fields` loads and renders | PASS | sf-9-5 browser test |
| Multiple sections fields per content type | PASS | sf-7-2 tests |
| Sections inside top-level tabs | PASS | sf-10-3, sf-11-4 browser tests |
| Sections inside children rejected | PASS | sf-1-2 validation tests |
| Undo/redo across both levels | PASS | integration tests |
| Validation at both levels, showWhen between siblings | PASS | sf-6-1, sf-6-2 tests |
| triggersPreviewRefresh causes full reload | PASS | sf-10-4, sf-12-6 browser tests |
| __FEATURE_LIVE_PREVIEW__ flag tree-shakes | PASS | sf-7-1, build verification |
| PHP loads new format, persists values, renders | PASS | PHP tests, browser tests |
| All existing tests pass after migration | PASS | 1441 tests passing |
| Dev harness demonstrates tabs + sections + settings | PASS | sf-9-5 browser test |
| No regression in existing functionality | PASS | full test suite |

All 12 acceptance criteria met.

### Assumptions Validated

| ID | Assumption | Outcome |
|----|-----------|---------|
| A1 | Path prefix change works cleanly | Validated — some nested-path bugs emerged in Phases 10/12 but were fixed |
| A2 | ComponentList/SelectorModal reusable | Validated — SectionsField is a thin wrapper around ComponentList |
| A3 | Clean post meta break acceptable | Validated — `_cf_sections` → `_wce_data` with no migration needed |
| A4 | Full iframe reload sufficient for triggersPreviewRefresh | Validated — works correctly after ES module fix |
| A5 | Config lookup functions adaptable | Validated — required rewrite of findSectionConfigByPath in Phase 10 |

---

## Recommendation

The spec is **complete and production-ready**. All 43 tasks passed, all acceptance criteria met, all assumptions validated. The code is well-tested (1,441 tests), type-safe, and has been reviewed at every phase boundary.

Move to `completed.yaml`.
