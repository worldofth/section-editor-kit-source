# Session 25 — wpi-6-review: Phase 6 boundary review

**Task**: wpi-6-review  
**Phase**: 6  
**Type**: review-fix  
**Date**: 2026-05-25  
**Final Verdict**: APPROVE with REQUEST_CHANGES (remediated)

---

## Summary

Phase 6 reviewed the premium shortcode field end-to-end across seven implementation tasks (wpi-6-1 through wpi-6-7), plus the cross-phase remediation of a latent wpi-3-1 bug. The review recommended APPROVE but surfaced ten findings (M1–M5, L1–L5) for human disposition. The human-decision step approved eight of those findings for remediation (M1–M5, L1, L2, L5) and skipped two (L3, L4) as harmless. All lesson and template catalogue recommendations were approved and applied. The review-fix wave applied all eight code fixes, five template updates, and operator-facing documentation across eight files. Post-remediation validation passed cleanly (Vitest 130 files / 2035 tests; PHP free 453 tests; PHP premium 243 tests; type-check and lint clean; tree-shake invariant confirmed in both build profiles). Phase 6 is now complete.

---

## Review Findings

### Critical and High

No critical or high findings. The review found the Phase 6 implementation to be sound across all primary dimensions: 5-touchpoint integration completeness, bundle tree-shake correctness, cross-phase remediation auditability, CF7 functional submission evidence, and prescribed lesson application.

### Medium Findings

All five medium findings were approved for fixing by the human decision step. They were quality-of-life and discoverability improvements rather than correctness blockers.

| Finding | Description | Disposition |
|---------|-------------|-------------|
| M1 | `useRegisteredShortcodes` inherited the global 30s `staleTime` — wasteful for a finite, plugin-lifecycle-bounded list | Fixed: `staleTime: 5 * 60 * 1000` added to `useQuery` options |
| M2 | Missing explicit retry policy — TanStack default `retry: 3` caused the tag picker to spin several seconds on server errors | Fixed: `retry: 1` added; one retry absorbs transient hiccups, surfaces genuine errors promptly |
| M3 | `loading` shape conflated `isLoading` and `isFetching`, causing the tag-picker loading placeholder to re-appear on background refetches | Fixed: `loading: query.isLoading` only; new `isRefetching: query.isFetching && !query.isLoading` flag added for future call sites |
| M4 | `AdminPagesTest.php` had no test for the malformed-YAML branch in the cross-plugin merge (the production try/catch was untested) | Fixed: `test_loadFieldTypes_skips_malformed_premium_yaml` added |
| M5 | The trust-model decision to remove `wp_kses_post` from `wce_text()` was documented only in PHP source docblocks, not in operator-facing docs | Fixed: New H2 section "Render-Time Trust Model (`wce_text`)" added to `docker/README.md` with WP-core parallel, save-time gate, and `wpce_text_value` opt-in example |

### Low Findings

| Finding | Description | Disposition |
|---------|-------------|-------------|
| L1 | Error path in `useRegisteredShortcodes` swallowed body parse failures silently | Fixed: `console.warn` added on parse failure |
| L2 | `__none__` Select sentinel in `ShortcodeField.tsx` was undocumented | Fixed: Multi-line comment added explaining Radix constraint and sentinel-to-empty-string translation |
| L3 | `wce_compose_shortcode_value` null-content check verbosity (`!== null && !== ''` vs `!empty()`) | Skipped per human decision: current behaviour is correct; the verbosity concern does not warrant a change |
| L4 | Sage fixture-setup edits not gated by build-profile flag (cta-1.blade.php has a `cta_shortcode` reference on the free site that renders as empty string) | Skipped per human decision: current behaviour is harmless; deviation documentation already acknowledges the state |
| L5 | `queryKey` used the literal string `'wce'` instead of a named constant | Fixed: `export const WCE_QUERY_NAMESPACE = 'wce' as const` added; `queryKey` updated to reference it |

---

## Human Decisions

**Decision 1 (Code Findings)**: REQUEST_CHANGES. The human approved fixes for M1, M2, M3, M4, M5, L1, L2, L5, and explicitly skipped L3 and L4 as-is.

**Decision 2 (Lessons)**: Approved all Section 2 recommendations as-is. The review's Section 2 prescribed "no new lessons recommended", "no weight bumps in this review", and "no merges" for `mock-referential-stability` / `vi-hoisted-for-vi-mock-factory`. The human approval codified the no-op stance; the review-fix step made zero edits to `lessons/index.yaml` or any lesson detail file.

**Decision 3 (Template Catalogue)**: Approved all five Section 3 recommendations. All five were applied during the review-fix wave.

---

## Remediation Applied

### Code Changes (Decision 1)

The review-fix wave edited five source and test files to apply M1–M5, L1, L2, and L5:

**`src/hooks/useRegisteredShortcodes.ts`** received the bulk of the changes. A new header docblock "TanStack Query tuning" section was added naming the wpi-6-review finding IDs (M1/M2/M3/L1/L5) and their rationale. `WCE_QUERY_NAMESPACE = 'wce' as const` was exported and used as the first `queryKey` segment (L5). `staleTime: 5 * 60 * 1000` was added to `useQuery` options (M1). `retry: 1` was added (M2). The return shape changed from `loading: query.isLoading || query.isFetching` to `loading: query.isLoading` plus the new `isRefetching: query.isFetching && !query.isLoading` flag (M3). The error-path `.catch(() => ({}))` was replaced with a logging variant that emits `console.warn('useRegisteredShortcodes: error response body was not JSON', parseErr)` before returning the empty-object fallback (L1).

**`src/hooks/useRegisteredShortcodes.test.ts`** required knock-on changes from M2 and M3. The test wrapper's `queryClient` factory gained `retryDelay: 0` in `defaultOptions.queries` so that the new `retry: 1` policy does not introduce real timing delays in the test suite. Two existing error-path tests that used `mockRejectedValueOnce` were flipped to `mockRejectedValue` (persistent rejection) so the queryFn's second attempt under `retry: 1` also sees the error. A new test `'exposes isRefetching as a flag distinct from loading (wpi-6-review M3)'` was added to contract-pin the independent flags.

**`src/components/fields/ShortcodeField.tsx`** received a multi-line comment above the `handleTagChange` useCallback explaining the `__none__` Radix-Select sentinel convention: why an empty-string value is rejected at mount, and how the sentinel translates to empty string in stored values via the `if (tag === '__none__')` branch (L2).

**`site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`** gained `test_loadFieldTypes_skips_malformed_premium_yaml` (M4). The test uses the existing `CrossPluginTestableAdminPages` subclass, writes one well-formed and one deliberately invalid YAML to a temp directory, invokes `loadFieldTypes()`, and asserts no throw, free entries survive, and the well-formed premium entry survives. The malformed entry's absence is implicitly verified by the array-shape assertions.

**`docker/README.md`** received a new H2 section "Render-Time Trust Model (`wce_text`)" placed between the existing plugin-visibility and worktree-development sections (M5). The section names the design decision, cites the WP-core parallel (`the_content` at priority 11 with no render-time kses), names the save-time gate as the canonical security boundary, provides a worked `wpce_text_value` filter example, and cross-references Phase 6 review Appendix F.

### Template Catalogue Changes (Decision 3)

**`templates/generator/general.md`** received three additions. Recommendation 1 added a paragraph after the predecessor-handoff runtime-read guidance stating that file:line citations in prompt bodies are advisory rather than authoritative (citing wpi-6-2, wpi-6-4, wpi-6-6 as evidence). Recommendation 4 added a "TanStack Query `staleTime` defaults for finite-list metadata queries" block with the four-bullet discipline (explicit longer staleTime, `refetchOnWindowFocus: false`, `retry: 1`, `loading: query.isLoading` only). Recommendation 5 added a "Malformed-input edge-case tests for cross-source / cross-plugin merge code" block naming the trigger condition, prescribed test pattern, and regression risk.

**`templates/generator/react-component.md`** received an "After-touchpoint-5 validation" sub-paragraph in the new-field-type discipline section (Recommendation 2). The sub-paragraph names schema regeneration as the step most often missed under iteration pressure, provides the explicit check command (`npm run generate:schema && git status --short`), and names expected and negative signal conditions.

**`templates/review/phase-review.md`** received a new H3 section "Trust-Model-Decisions Appendix" inside the Phase-Specific Adaptation section (Recommendation 3). The H3 names the trigger condition (render-time security gate removed or weakened), codifies the canonical three-element appendix shape (defensibility assessment, disposition recommendation, documentation recommendation), and cross-references Phase 6 review Appendix F.

`composition-diagram.md` was reviewed and explicitly no-op: the three template edits are content-additions within existing sub-sections and do not change any template's purpose or applicability.

---

## Deferrals

**L3** (null-content verbosity in `wce_compose_shortcode_value`): Deferred by human decision. Current behaviour is correct; the `!== null && !== ''` pattern is slightly verbose but not fragile in practice. Recorded in the human-decision handoff; no downstream task created.

**L4** (Sage fixture `cta_shortcode` field not gated on premium build): Deferred by human decision. The Blade template's `?? ''` null-coalescing prevents any runtime error on free sites. The state is acknowledged in the wpi-6-7 deviation documentation. Recorded in the human-decision handoff; no downstream task created.

**Weight bump candidate for `wp-cross-plugin-hook-contract` (3 → 4)**: The review explicitly recommended "not bumping in this review; revisit at wpi-review-full when cross-spec evidence base is broader." Deferred to `wpi-review-full`.

**Documentation drift candidate for `mock-referential-stability` + `vi-hoisted-for-vi-mock-factory` merge evaluation**: The review recommended "not merging in this review." Deferred for future template-maintenance attention.

---

## Follow-On Tasks Suggested

The review-fix step recommended a re-review to verify the remediation lands cleanly. The specific verification scope named:

1. Eight code findings (M1–M5, L1, L2, L5) resolved in their respective files
2. Two skipped findings (L3, L4) documented as deferred and not regressed
3. Five template recommendations present and well-formed
4. `composition-diagram.md` reviewed and explicitly no-op-documented
5. All validations passing (no regression)
6. Bundle tree-shake invariant intact

No new downstream implementation tasks were created by this review.

---

## Lessons Applied

The review-fix step cited five lessons:

- **handoff-runtime-read (weight 5)**: All touched files were read at runtime before editing. Line numbers from the review report were treated as advisory; each insertion point was verified structurally.
- **test-failures-never-out-of-scope (weight 5)**: The `retry: 1` change broke two existing tests (timing out on `retryDelay`). These were fixed as part of the M2 fix rather than passed through.
- **fix-all-errors (weight 3)**: Post-validation confirmed no surprise residuals; build and test count deltas (+1/+1) matched the new tests added.
- **acceptance-criteria (weight 4)**: All eight approved fixes applied; all six validation gates passed before the step closed.
- **premium-suite-default-test (weight 3)**: Both PHP suites (free and premium) were executed and verified separately. Free: 453 tests; premium: 243 tests.

---

## Validation

Final validation results after review-fix wave, from `review-fix-result-1.md`:

| Check | Status | Notes |
|-------|--------|-------|
| `npm run type-check` | PASS | Zero errors |
| `npm run lint` | PASS | Zero errors, zero warnings |
| `npm run test` (Vitest) | PASS | 130 files / 2035 tests (was 2034; +1 new isRefetching test) |
| `make test` (PHP free) | PASS | 453 tests / 1424 assertions / 1 pre-existing skip (was 452; +1 malformed-YAML test) |
| `make test` (PHP premium) | PASS | 243 tests / 1321 assertions |
| `npm run build:free` | PASS | ShortcodeField absent from dist .js (tree-shake confirmed) |
| `npm run build:premium` | PASS | ShortcodeField present as `ShortcodeField-CIA85wFo.js` + lazy-import reference in `main-D9NRV6SF.js` |

Tree-shake invariant confirmed post-remediation: zero `ShortcodeField` matches in free dist assets; multiple matches in premium dist including the dedicated chunk. No regression introduced.

---

## Phase 6 Closure Signal

Phase 6 is fully complete. All seven implementation tasks (`wpi-6-1` through `wpi-6-7`) have passed and the phase review has approved after remediation. The premium shortcode field is delivered end-to-end:

- Feature-flag plumbing (wpi-6-1) with correct tree-shake in both build profiles
- REST endpoint for registered shortcode discovery (wpi-6-2)
- Cross-plugin field-type discovery via file-system scan with protected seams (wpi-6-3)
- Render-time security model corrected, shortcode.yaml added, cross-phase wpi-3-1 bug remediated (wpi-6-4)
- TanStack Query hook for shortcode registration data (wpi-6-5), now with 5-minute staleTime, retry policy, and correct loading/isRefetching shape
- ShortcodeField React component with all 5 integration touchpoints plus COMPOUND_FIELD_TYPES and ambient .d.ts (wpi-6-6)
- CF7 functional submission proven via two independent agent-browser fixtures (wpi-6-7)

The `wp_kses_post` render-time trust-model decision is now surfaced in `docker/README.md`; the cross-plugin discovery architecture is covered by a malformed-YAML test; the `useRegisteredShortcodes` hook's finite-list query configuration is corrected with explicit TanStack tuning. The next pending task is `wpi-review-full` (Phase 999: full-spec review).
