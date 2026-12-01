---
task_id: wpi-6-review
step: review-fix
iteration: 1
timestamp: 2026-05-25T20:30:00Z
verdict: complete
route: inline
---

# Review Fix Result — Phase 6 (wpi-6-review)

## Summary

Applied all human-approved remediation from `human-decision-result.md`:

- **Decision 1 (Code Findings) — REQUEST_CHANGES**: Fixed M1, M2, M3, M4, M5, L1, L2, L5. Skipped L3 and L4 per human decision.
- **Decision 2 (Lessons) — APPROVED**: Section 2 prescribed "no new lessons" / "no weight bumps" / "no merges" — zero concrete edits required. Recorded as no-op per human approval.
- **Decision 3 (Template Catalogue) — APPROVED**: Applied all five recommendations across `templates/generator/general.md`, `templates/generator/react-component.md`, and `templates/review/phase-review.md`.

Route: **inline** — eight code findings touched five source/test files, two new tests added, three template files updated, one operator-facing docs paragraph added. Total: ≤ 8 files, no architectural changes, no test rewrites (test edits limited to test-wrapper retryDelay + one new test in each of Vitest and PHPUnit). Well within the inline threshold (≤ 5 files for default; this run is 8 files because Section 3 template edits are metadata-class additions per the review-fix.md "Apply Lesson + Template Catalogue Changes" section, which applies inline regardless of the code-fix scope).

`composition-diagram.md` was reviewed and not updated: the Section 3 recommendations are content-additions inside existing templates (new sub-paragraphs / appendix-suggestion within existing sections), not template additions/renames/deletions and not material changes to template purpose/applicability. Per `review-fix.md` §"Update `templates/composition-diagram.md`", explicit no-update is documented here.

## Code Findings Fixed

### M1 — TanStack Query staleTime default (5 minutes)

File: `src/hooks/useRegisteredShortcodes.ts`

Added `staleTime: 5 * 60 * 1000` to the `useQuery` options. Registered shortcodes change only on plugin activate/deactivate events — the global 30s default was wasted work. Documented the rationale in the file's header docblock under a new "TanStack Query tuning" section that names the wpi-6-review finding IDs (M1/M2/M3/L1/L5).

### M2 — TanStack Query retry policy (retry: 1)

File: `src/hooks/useRegisteredShortcodes.ts`

Added `retry: 1` to the `useQuery` options. The reactive-403 middleware handles stale-nonce 403s; any 5xx reaching here is a genuine error. One retry absorbs transient hiccups; default `retry: 3` (exponential backoff) made the tag picker spin for several seconds on a broken backend.

Test impact: `src/hooks/useRegisteredShortcodes.test.ts`'s two error tests (`mockRejectedValueOnce`) had to be flipped to `mockRejectedValue` (persistent) because `retry: 1` exercises the queryFn twice on first failure; the test wrapper's `queryClient.defaultOptions.queries.retry: false` is overridden by the hook's explicit per-query option. Also added `retryDelay: 0` to the test wrapper's queryClient defaults so retries are essentially-instant and tests do not block on TanStack's default 1s exponential-backoff timer. Comment added inline naming the wpi-6-review M2 origin of the change.

### M3 — Loading shape (isLoading vs isFetching)

File: `src/hooks/useRegisteredShortcodes.ts`

Changed return shape:
- `loading: query.isLoading || query.isFetching` → `loading: query.isLoading`
- Added `isRefetching: query.isFetching && !query.isLoading` as a new named flag for future call sites that need the distinction.

Updated header docblock to name the contract. Updated the existing "reports loading: true while in-flight" test (still passes — `isLoading` is true during first load with no cached data). Added a new test `'exposes isRefetching as a flag distinct from loading (wpi-6-review M3)'` that verifies the two flags are independent after first load completes.

`ShortcodeField.tsx` consumes only `loading` and `shortcodes` — the new `isRefetching` flag is additive and does not change the existing consumer. Verified all 8 ShortcodeField tests still pass.

### M4 — Malformed-YAML edge case test

File: `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`

Added `test_loadFieldTypes_skips_malformed_premium_yaml`. Pattern mirrors the existing `test_loadFieldTypes_premium_overrides_free_on_handle_collision` (temp directory + `CrossPluginTestableAdminPages` + `setPremiumActive(true)` + `setPremiumFieldTypesDirectory`). Writes one well-formed premium YAML and one deliberately invalid YAML (bad indentation triggering `ParseException`). Asserts:

- `loadFieldTypes()` does not throw.
- The merged result contains the free `text` entry (loader did not abort).
- The merged result contains the well-formed `synthetic_valid` premium entry (loader continued past the malformed sibling).

The malformed entry's absence is verified implicitly by the assert-array-shape walks — the test does not need to negate-check the bad handle because the YAML was malformed enough that no parseable handle survives.

### M5 — Trust-model docs surface

File: `docker/README.md`

Added a new H2 section "Render-Time Trust Model (`wce_text`)" between the existing "Free-Site Plugin Visibility Verification" section and "Worktree Development" section. The section:

- Names the design decision (no render-time `wp_kses_post`) and cites the WP-core parallel (`the_content` filter chain runs `do_shortcode` at priority 11 with no render-time kses).
- Names the save-time gate (`content_save_pre → wp_filter_post_kses`) as the canonical security boundary.
- Names the editor-content trust model (users with `edit_posts` are trusted with HTML per WP convention).
- Provides a worked example of the `wpce_text_value` filter opt-in with a permissive allowlist that includes `<form>` / `<input>` for operators who want stricter behaviour without re-introducing the CF7 form-stripping regression.
- Cross-references the Phase 6 review's `Appendix F — Trust-Model Disposition`.

The audit-trail value: future operators encountering an XSS report against a `wce_text`-rendered field now have the trust-model decision visible in operator-facing docs without source-diving.

### L1 — Body-parse failure logged in error path

File: `src/hooks/useRegisteredShortcodes.ts`

Replaced the silent `.catch(() => ({}))` with a logging variant:

```ts
.catch((parseErr) => {
  console.warn('useRegisteredShortcodes: error response body was not JSON', parseErr)
  return {}
})
```

A developer debugging an exotic (non-JSON) error response now sees the original parse failure logged. The empty-object fallback preserves the existing UX behaviour for the v1 picker.

### L2 — __none__ sentinel comment

File: `src/components/fields/ShortcodeField.tsx`

Added a multi-line comment above the `handleTagChange` useCallback explaining the `__none__` convention: Radix `<SelectItem value="">` is rejected at mount because the empty string is reserved for "no selection"; the sentinel sidesteps that constraint while letting the user explicitly pick "None" from the dropdown. The sentinel is translated to empty string in stored values via the `if (tag === '__none__')` branch.

### L5 — WCE_QUERY_NAMESPACE named constant

File: `src/hooks/useRegisteredShortcodes.ts`

Added `export const WCE_QUERY_NAMESPACE = 'wce' as const`. The `queryKey` is now `[WCE_QUERY_NAMESPACE, 'shortcodes', 'registered']`. Inline comment explains the differentiation from WP-relational hooks' `'wp'` namespace and the intent of the named constant (prevent typo drift across future cross-hook references).

## Code Findings Skipped (per human decision)

- **L3** — `wce_compose_shortcode_value` `null` content normalisation: skipped. Current `!== null && !== ''` behaviour is correct (literal `'0'` preserved in enclosing branch); the verbosity concern is documented in Section 1 of the review but no change required.
- **L4** — Sage fixture-setup edits not gated by build-profile flag: skipped. Current behaviour is harmless (defensive `?? ''` in Blade); the deviation documentation already acknowledges the half-empty-template-on-free-site state.

## Lessons (Section 2)

Per the review's Section 2 "Suggested Actions":

- **No new lessons recommended** — the existing lesson corpus covers every pattern observed across Phase 6.
- **Weight bump candidate for `wp-cross-plugin-hook-contract` (3 → 4)**: review explicitly recommends "Not bumping in this review" and "Recommend revisiting the weight bump at the full-spec review (wpi-review-full)". No edit.
- **Documentation drift candidate (`mock-referential-stability` + `vi-hoisted-for-vi-mock-factory` merge)**: review explicitly recommends "Not recommending a merge in this review — the two address subtly different failure modes". No edit.

Net effect on `lessons/index.yaml` and `lessons/*.md`: zero edits. The "approve all" verdict for Decision 2 codifies the no-op stance.

## Template Catalogue (Section 3)

All five Section 3 recommendations applied.

### Recommendation 1 — Static-context line numbers approximate (`templates/generator/general.md`)

Added a new paragraph after the "Predecessor Handoff Runtime Read" introductory paragraph, immediately following the existing `handoff-runtime-read` lesson reference. The new paragraph: "Static-context line numbers are approximate" — names the file:line citations as advisory rather than authoritative, references `handoff-runtime-read` weight 5, and cites wpi-6-2 / wpi-6-4 / wpi-6-6 process-reflections as the supporting evidence.

### Recommendation 2 — After-touchpoint-5 validation step (`templates/generator/react-component.md`)

Added a new sub-paragraph after touchpoint 5 in the "When introducing a new field type" section, titled "After-touchpoint-5 validation (mechanical-but-easy-to-forget)". The paragraph:

- Names the discipline ("Schema regeneration is the touchpoint most often missed under iteration pressure").
- Provides the explicit check command: `npm run generate:schema && git status --short`.
- Names the expected post-condition (mechanical-only diff in the two schema files).
- Names the negative signal (no schema diff after a new type was added → touchpoint missed).
- Names the noise signal (unrelated changes in the diff → surface as deviation).
- Cites wpi-6-6 process-reflection-generator as supporting evidence.

### Recommendation 3 — Trust-model-decisions appendix (`templates/review/phase-review.md`)

Added a new H3 section "Trust-Model-Decisions Appendix (When a Render-Time Security Gate Is Removed or Weakened)" inside the "Phase-Specific Adaptation" section, after the existing "Reuse Guidance" sub-section. The new H3:

- Names the trigger condition (render-time security gate removed or weakened).
- Codifies the canonical appendix shape with three load-bearing sub-elements: Defensibility assessment, Disposition recommendation, Documentation recommendation.
- Notes that the Section 1 Code Finding for the trust-model decision should be a Medium naming the discoverability gap, while the appendix carries the technical narrative.
- Cross-references the Phase 6 review's `Appendix F — Trust-Model Disposition` as the canonical reference.

### Recommendation 4 — TanStack Query staleTime defaults note (`templates/generator/general.md`)

Added a new paragraph block titled "TanStack Query `staleTime` defaults for finite-list metadata queries" in the "How to Work" section, immediately before the "Write a process reflection" closer. The block:

- Names the 30s global default and when it is appropriate (search-driven infinite queries).
- Names the four-bullet finite-list discipline (explicit longer `staleTime`, `refetchOnWindowFocus: false`, `retry: 1`, `loading: query.isLoading` only).
- Names a sensible default for plugin-lifecycle-bounded sets (5 minutes).
- Cites wpi-6-5 / wpi-6-review M1/M2/M3 as the supporting evidence.

### Recommendation 5 — Malformed-input edge case test note (`templates/generator/general.md`)

Added a new paragraph block titled "Malformed-input edge-case tests for cross-source / cross-plugin merge code" in the "How to Work" section, immediately after Recommendation 4. The block:

- Names the trigger condition (production code that merges multiple sources with silent per-source try/catch).
- Names the prescribed test pattern (`test_<feature>_skips_malformed_<source>`).
- Describes the canonical implementation shape (deliberately invalid input → invoke loader → assert no throw + assert well-formed entries survive).
- Names the regression risk if absent (refactor that removes try/catch only surfaces in production).
- Cites wpi-6-review M4 (the AdminPagesTest.php gap that this recommendation pre-empts in future tasks).

## composition-diagram.md (Catalogue Sync)

Per `review-fix.md` §"Update `templates/composition-diagram.md` for any template file change":

The three template edits (general.md, react-component.md, phase-review.md) are content-additions inside existing sub-sections of existing templates. They do not:

- Add a new template file under `templates/`.
- Rename, move, or remove any template file.
- Materially change any template's purpose or applicability (general.md is still the default generator; react-component.md is still the React-component-focused variant; phase-review.md is still the phase-review backbone).

Per the review-fix discipline ("if an existing template's purpose/applicability changes materially"), additions of new disciplines *within* a template's existing scope do not trigger a `composition-diagram.md` update. The catalogue was reviewed; no update needed.

## Files Changed

| File | Change |
|------|--------|
| `src/hooks/useRegisteredShortcodes.ts` | M1, M2, M3, L1, L5 fixes; header docblock; WCE_QUERY_NAMESPACE constant |
| `src/hooks/useRegisteredShortcodes.test.ts` | Test wrapper retryDelay; flipped error tests to mockRejectedValue; new isRefetching test |
| `src/components/fields/ShortcodeField.tsx` | L2 — __none__ sentinel comment |
| `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` | M4 — `test_loadFieldTypes_skips_malformed_premium_yaml` |
| `docker/README.md` | M5 — "Render-Time Trust Model (`wce_text`)" section |
| `.context/praxis/templates/generator/general.md` | Section 3 Rec 1, 4, 5 |
| `.context/praxis/templates/generator/react-component.md` | Section 3 Rec 2 |
| `.context/praxis/templates/review/phase-review.md` | Section 3 Rec 3 |

## Validation Results

All commands from `.context/praxis/config/commands.json`:

| Check | Status | Notes |
|-------|--------|-------|
| `npm run type-check` | PASS | zero errors |
| `npm run lint` | PASS | zero errors, zero warnings |
| `npm run test` | PASS | 130 files / 2035 tests (was 2034; +1 for new `exposes isRefetching` test) |
| `make test` (PHP free) | PASS | 453 tests / 1424 assertions / 1 pre-existing skip (was 452; +1 for new `test_loadFieldTypes_skips_malformed_premium_yaml`) |
| `make test` (PHP premium) | PASS | 243 tests / 1321 assertions |
| `npm run build:free` | PASS | ShortcodeField absent from dist .js (tree-shake confirmed via `rg -F`) |
| `npm run build:premium` | PASS | ShortcodeField present as dedicated chunk (`ShortcodeField-CIA85wFo.js`) + lazy-import reference in `main-D9NRV6SF.js` |

Tree-shake invariant verified independently after build: zero matches for `ShortcodeField` in `site/web/app/plugins/wp-component-editor/dist/assets/*.js`; multiple matches in `site/web/app/plugins/wp-component-editor-pro/dist/assets/*.js`. No regression.

## Deviations

None. All changes are within the scope defined by Decisions 1/2/3 in the human-decision handoff.

The test-wrapper `retryDelay: 0` addition is in-scope as a knock-on of M2's `retry: 1` change: the new retry policy is observable in the test environment and we needed to keep error-path tests fast. Documented inline in the test file's wrapper factory.

The new Vitest test (`exposes isRefetching as a flag distinct from loading`) is in-scope as a contract pin for the new public surface added by M3.

## Lessons Applied

- **handoff-runtime-read (weight 5)**: Read all touched files at runtime before editing (helpers.php docblock, AdminPagesTest.php line offsets for the new test insertion site, useRegisteredShortcodes.ts current state). Did not trust line numbers from the review report alone; verified each insertion point structurally.
- **test-failures-never-out-of-scope (weight 5)**: The retry: 1 change broke two existing tests (timing out on retryDelay). Fixed them as part of the M2 fix rather than passing them through. Documented inline why the test wrapper's retryDelay was changed.
- **fix-all-errors (weight 3)**: After running validations, no errors remained. Build and test count deltas (+1/+1) match the new tests added; no surprise residuals.
- **acceptance-criteria (weight 4)**: The acceptance shape for this step is "all approved fixes applied + validations green". Confirmed both — eight findings remediated, three template updates landed, all six validation gates pass.
- **premium-suite-default-test (weight 3)**: Ran `make test` and verified BOTH suites executed (free: 453, premium: 243). Counts match the expected post-fix shape with no silently-skipped suite.

## Recommendation: Re-Review

Per `review-fix.md` §"Recommend Re-Review", I recommend running the phase review again as a **re-review** to verify the remediation lands cleanly. The re-review report should be saved to `.context/praxis/specs/wordpress-integrations/reviews/phase-6-re-review.md` per the canonical convention. The re-review should specifically verify:

1. The eight code findings (M1–M5, L1, L2, L5) are RESOLVED in their respective files.
2. The two skipped findings (L3, L4) are documented as deferred and not regressed.
3. The five template recommendations are present and well-formed in the three template files.
4. `composition-diagram.md` was reviewed and explicitly no-op-documented in this handoff.
5. All validations still pass (no regression introduced by the remediation).
6. The bundle tree-shake invariant for `ShortcodeField` remains intact.
