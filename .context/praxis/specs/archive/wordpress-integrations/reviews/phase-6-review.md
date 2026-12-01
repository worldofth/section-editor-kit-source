# Code Review: wordpress-integrations - Phase 6: Premium shortcode field

## Summary

Phase 6 ships the premium shortcode field type end-to-end across seven tasks (wpi-6-1 through wpi-6-7), plus a deliberate cross-phase remediation of a latent bug introduced in wpi-3-1 (render-time `wp_kses_post` stripping CF7's `<form>` output). The deliverable is composed of:

- **Build plumbing** (wpi-6-1): `__FEATURE_FIELD_SHORTCODE__` compile-time flag + `wordpress-shortcodes` build-profile group added to `FIELD_GROUPS`, premium.yaml, free.yaml. Tree-shake invariant established.
- **REST endpoint** (wpi-6-2): `GET /wce/v1/shortcodes/registered` returns sorted registered shortcode tags, edit_posts gated, registered unconditionally on the premium plugin (independent of `global.yaml`).
- **Cross-plugin field-type discovery** (wpi-6-3): Free-plugin `AdminPages::loadFieldTypes()` extended to scan premium `configs/field-types/` and merge results, gated on `is_plugin_active()` so premium-absent is byte-identical to pre-task.
- **Render-time security model fix + shortcode.yaml** (wpi-6-4): Removed `wp_kses_post` from `wce_text()`; added `wce_compose_shortcode_value` composer with `sanitize_key` + `esc_attr`; spec.md A7 row updated with remediation note; shortcode.yaml field-type config (icon: code) added.
- **TanStack Query hook** (wpi-6-5): `useRegisteredShortcodes` mirrors `usePostSearch` pattern (useQuery + `parse: false` + Response-discriminated error path). Includes orchestrator-applied baseline fix to `vite-plugins/feature-flags.test.ts`.
- **ShortcodeField React component** (wpi-6-6): Full 5-touchpoint integration (FieldType union, SectionConfigField variant, LAZY_FIELD_COMPONENTS guard, ALL_KNOWN_FIELD_TYPES set entry, schema regeneration) + COMPOUND_FIELD_TYPES bonus + ambient .d.ts + vite.config.ts define block. Tag picker (Select fallback for absent Combobox), dynamic attribute editor with stable per-row UUIDs, optional content textarea.
- **Browser round-trip** (wpi-6-7): All five CF7 scenarios passed against the live premium Docker site, including functional submission reaching CF7's AJAX handler. WP-CLI meta verification confirmed `{tag: "contact-form-7", atts: {id: "328"}}` serialisation contract.

Two evaluator iterations occurred (wpi-6-2 docblock broadening; wpi-6-6 fieldValue referential stability + static fireEvent import). Three budget-counted deviations recorded (wpi-6-4 cross-phase remediation, wpi-6-5 baseline test fix, wpi-6-7 Option A Sage fixture edits). Assumption Validation Log rows A4 and A6 moved to Confirmed; A7 received a dated remediation acknowledgement.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `build-profiles/free.yaml` | +2 | PASS |
| `build-profiles/premium.yaml` | +2 | PASS |
| `vite-plugins/feature-flags.ts` | +1 | PASS |
| `vite-plugins/feature-flags.d.ts` | +1 | PASS |
| `vite-plugins/feature-flags.test.ts` | +8/-0 | PASS |
| `vite.config.ts` | +1 | PASS |
| `src/types/index.ts` | +2 | PASS |
| `src/components/fields/FieldRenderer.tsx` | +8/-0 | PASS |
| `src/components/fields/ShortcodeField.tsx` | +244 (new) | PASS |
| `src/components/fields/ShortcodeField.test.tsx` | +285 (new) | PASS |
| `src/hooks/useRegisteredShortcodes.ts` | +67 (new) | PASS |
| `src/hooks/useRegisteredShortcodes.test.ts` | +144 (new) | PASS |
| `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` | +93 | PASS (mechanical) |
| `site/web/app/plugins/wp-component-editor/schemas/post-type.schema.json` | +93 | PASS (mechanical) |
| `site/web/app/plugins/wp-component-editor/includes/helpers.php` | +81/-? | PASS |
| `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` | +116/-? | PASS |
| `site/web/app/plugins/wp-component-editor/tests/HelpersTest.php` | +128/-? | PASS |
| `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` | +173 | PASS |
| `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` | +63/-6 | PASS |
| `site/web/app/plugins/wp-component-editor-pro/tests/ShortcodesRegisteredRouteTest.php` | +166 (new) | PASS |
| `site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml` | +87 (new) | PASS |
| `site/web/app/plugins/wp-component-editor-pro/configs/field-types/.gitkeep` | +0 (new) | PASS |
| `site/web/app/themes/sage/resources/views/blocks/cta-1.yaml` | +5 | PASS (pre-approved Option A) |
| `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` | +1 | PASS (pre-approved Option A) |
| `.context/praxis/specs/wordpress-integrations/spec.md` | +6/-? | PASS |
| `.context/praxis/diagrams/architecture/overall-architecture.md` | +/-12 | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` zero errors |
| Lint | PASS | `npm run lint` zero errors, zero warnings |
| Vitest | PASS | 130 files / 2034 tests, all passing |
| PHP free suite | PASS | 452 tests / 1421 assertions / 1 pre-existing skip |
| PHP premium suite | PASS | 243 tests / 1321 assertions |
| Build:free | PASS | ShortcodeField absent from dist (tree-shake confirmed) |
| Build:premium | PASS | ShortcodeField-2-btITOU.js present in dist |
| feature-flags.json (free) | PASS | `groups.wordpress-shortcodes: false`, `fields.shortcode: false` |
| feature-flags.json (premium) | PASS | `groups.wordpress-shortcodes: true`, `fields.shortcode: true` |

## What's Good

- **The 5-touchpoint discipline landed atomically.** wpi-6-6's commit covers every required integration point (FieldType union, SectionConfigField variant, LAZY_FIELD_COMPONENTS, ALL_KNOWN_FIELD_TYPES, schema regeneration) plus the bonus COMPOUND_FIELD_TYPES inclusion. The Phase 6 specification's "new field type" discipline is now a worked example for future field types.
- **Cross-plugin field-type discovery uses protected seams for testability.** `isPremiumPluginActive()`, `getPremiumFieldTypesDirectory()`, and `emitCollisionWarning()` are all `protected` methods overridable via test subclass — no WordPress filter chains required, no global state mocks. The pattern mirrors `getFieldTypesDirectory()` which already existed; the consistency makes the codebase easier to reason about.
- **`wce_compose_shortcode_value` correctly escapes attributes.** Keys via `sanitize_key()`, values via `esc_attr()` — the canonical WP escaping pair for HTML attribute names and values. The content key is deliberately not escaped (commonly contains HTML markup); the trust-model rationale is documented in the docblock and consistent with WP core's `the_content` semantics.
- **The wp_kses_post removal carries a regression-prevention test.** `test_wce_text_preserves_form_elements` asserts that `<form>` and `<input>` elements survive `wce_text()` — if wp_kses_post is ever reintroduced, this test fails immediately. The docblock explicitly names this as the regression sentinel for the wpi-6-4 fix.
- **The Phase 6 acceptance criterion is met end-to-end with functional evidence, not just markup.** wpi-6-7's Scenario 5 reached CF7's AJAX handler and got the standard "email delivery failed" response (expected in dev). This is markup-AND-behaviour equivalence — the spec's "rendered output matches what a hand-authored shortcode of the same shape would produce" criterion is verified at the strongest possible level.
- **Both generator and evaluator ran independent fixtures.** wpi-6-7's evaluator created its own fixture post (341) separate from the generator's (339), so the verdict carries cross-evaluator agreement rather than just generator confidence.
- **Bundle tree-shake is verifiable.** Zero matches for ShortcodeField in free dist .js files; multiple matches in premium dist including the dedicated `ShortcodeField-2-btITOU.js` chunk. The same invariant pattern as `__FEATURE_FIELD_GLOBAL_SECTION__`.
- **The orchestrator fix for the baseline feature-flags test is correctly scoped.** wpi-6-5's orchestrator caught a latent baseline failure from wpi-6-1 (missing test expectations for `wordpress-shortcodes` group) and fixed it narrowly — only test assertions were changed. The `test-failures-never-out-of-scope` (weight 5) lesson was correctly applied without scope creep.
- **Lesson application is auditable, not just claimed.** Each task's progress session records concrete evidence (rg outputs, file:line citations, test counts) for each prescribed lesson — there is a paper trail per application rather than a self-assessment summary.

---

## Section 1: Code Findings

### Critical (C)

_No code findings._

### High (H)

_No code findings._

### Medium (M)

**M1: `useRegisteredShortcodes` inherits the 30s default staleTime — consider longer for a finite, slow-changing list.**

`src/hooks/useRegisteredShortcodes.ts` does not set an explicit `staleTime`, so it inherits the global default of `30_000` ms from `queryClient.ts`. Registered shortcodes change only on plugin activation/deactivation events; refetching every 30 seconds against the editor's active session is wasted work. Suggest `staleTime: 5 * 60 * 1000` (5 minutes) or longer, with `refetchOnWindowFocus: false` if the hook can opt out of the default. This is a performance-class finding (extra REST round-trips during editing sessions), not a correctness finding — the contract is correct.

Recommended remediation: add `staleTime: 5 * 60 * 1000` to the `useQuery` options in `useRegisteredShortcodes.ts`. Document the rationale in the file's header comment.

**M2: `useRegisteredShortcodes` lacks an error retry policy.**

The reactive-403 middleware handles stale-nonce 403s, but a genuine 500 from the premium plugin's REST handler currently triggers TanStack Query's default retry policy (`retry: 3` with exponential backoff). For a finite-list query that backs a tag picker UX, three blocking retries on each 500 is a poor failure mode — the tag picker simply spins for several seconds before showing empty. Suggest `retry: 1` (one retry to absorb transient infra hiccups; if it still fails, surface the error immediately so the user knows the picker is broken).

This is a UX-class Medium finding, not a correctness finding.

**M3: `useRegisteredShortcodes`'s `loading` shape conflates `isLoading` and `isFetching`.**

The hook returns `loading: query.isLoading || query.isFetching`. Once data is cached, `isFetching` becomes true during background refetches — meaning the tag picker's loading placeholder (`"Loading shortcodes…"`) would re-appear on every refetch trigger (window focus, mutation invalidation), even though stale data is already available. The canonical TanStack Query pattern is to expose only `isLoading` (true on first load), letting the UI keep showing data while `isFetching` is true. Suggest `loading: query.isLoading` and adding a separate `isRefetching: query.isFetching && !query.isLoading` if a future call site needs the distinction.

This is a UX-class Medium finding. Current impact is limited because the v1 picker is the only consumer and the user is unlikely to observe a refetch mid-interaction.

**M4: AdminPagesTest.php has no test for malformed-YAML in the premium field-types directory.**

The new three tests in AdminPagesTest.php (`test_loadFieldTypes_returns_only_free_when_premium_directory_absent`, `..._merges_premium_yamls_..._present`, `..._premium_overrides_free_on_handle_collision`) cover the happy paths and the collision path, but there is no test confirming that a malformed premium YAML (parse exception) is silently skipped — the production code at `scanFieldTypesDirectory()` lines 536–540 catches `ParseException` and continues, but no test exercises this branch. A regression that removed the `try/catch` would not be caught by the current suite.

Recommended remediation: add `test_loadFieldTypes_skips_malformed_premium_yaml` that writes a deliberately invalid YAML (e.g., `key: : :`) to a temp directory, invokes the loader, and asserts the merged result contains free entries but not the malformed one. Optional but proportionate to the test discipline already in place.

**M5: The trust-model decision (removed `wp_kses_post`) deserves a more prominent surface than a docblock.**

wpi-6-4 removed render-time kses sanitisation in favour of save-time-only sanitisation (matching WP core's the_content semantics). The decision is documented in the `wce_text()` docblock and the regression test's docblock, but a site operator running both the free and premium plugins is not necessarily reading PHP source. The trust-model semantics — and the `wpce_text_value` filter as the opt-in surface for stricter sanitisation — should be discoverable from a more visible location.

This is recorded as Section 1 (security-class Medium), not Critical, because: (a) it matches WP core's contract, (b) save-time kses remains the canonical gate for users without `unfiltered_html`, (c) the `wpce_text_value` filter is documented as the theme-side opt-in. See Appendix F for the broader trust-model disposition discussion.

Recommended remediation: add a short paragraph to `docker/README.md` or the plugin's main README naming the render-time trust-model decision and pointing at the `wpce_text_value` filter as the opt-in. The audit-trail value compounds: future operators encountering an XSS report in a wce_text-rendered field have the trust-model decision visible without reading source.

### Low (L)

**L1: `useRegisteredShortcodes`'s error path swallows the body parse error.**

```ts
const body = await err.clone().json().catch(() => ({}))
```

If the Response body is not JSON, the parsed body becomes an empty object and the error message defaults to `Registered shortcodes fetch failed: <status>`. This is fine for the v1 picker UX but loses the original body content (which might be HTML, plain text, or a different shape entirely). Suggest logging the parse failure to console.warn at minimum so a developer debugging an exotic error response sees the original payload.

**L2: ShortcodeField's `__none__` sentinel is reasonable but undocumented.**

`src/components/fields/ShortcodeField.tsx:81-86` uses the string `'__none__'` as the Select's "no shortcode" placeholder value. The convention works (the production stored value becomes `''` when None is selected), but a developer reading the file may wonder why the sentinel doubles. A one-line comment noting the convention (e.g., `// __none__ is the Radix-Select sentinel for "no value selected" — translated to empty string in storage`) would help.

**L3: `wce_compose_shortcode_value` doesn't normalise `null` content values.**

The composer treats `content === null` and `content === ''` as the "self-closing" branch. The check is `if ($content !== null && $content !== '')`. A defensive coder might instead check `if (!empty($content))` to cover `'0'` (the string zero is unlikely but is a valid content body). The current behaviour is correct (a literal `'0'` is preserved in the enclosing branch), but the explicit `!== null && !== ''` is slightly fragile to future changes.

This is a Low — current behaviour is correct, the convention is just slightly verbose.

**L4: The Sage fixture-setup edits in wpi-6-7 are documented as a deviation but not gated by the build-profile flag.**

`site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` and `cta-1.yaml` now reference a `cta_shortcode` field that only exists on the premium build. On the free site, the field is silently absent from the editor; the Blade template's `{!! wce_text($data['cta_shortcode'] ?? '') !!}` evaluates to empty string. This is correct behaviour (defensive null-coalescing), but the Sage template is now a half-empty template on the free site. The deviation documentation acknowledges this; a future cleanup may want to gate the Blade line on the premium build's existence.

This is a Low — current behaviour is harmless.

**L5: `useRegisteredShortcodes`'s queryKey uses the literal string `'wce'` instead of a named constant.**

Other relational hooks use `['wp', ...]`. The shortcodes hook uses `['wce', ...]`. The differentiation is intentional (wce-namespaced REST), but a named constant (e.g., `WCE_QUERY_NAMESPACE = 'wce' as const`) would make the convention discoverable and prevent typos in future cross-hook references.

### Process Observations

#### Common Friction Points

Across the seven Phase 6 tasks, three process-reflection friction patterns recurred:

- **Static-context inaccuracy**: Multiple tasks (wpi-6-2, wpi-6-4, wpi-6-6) noted that static-context excerpts in their prompts had drifted from runtime files by 2-15 line numbers. The `handoff-runtime-read` lesson (weight 5) was the canonical mitigation; generators uniformly used targeted reads to verify before editing. The static-context inaccuracy doesn't cause failures, but does add a runtime-verification step at task-execution time. Worth noting for future task-creation: line-number citations in prompts should be presented as "approximate, verify at runtime" rather than authoritative.
- **Schema regeneration as an easy-to-forget touchpoint**: wpi-6-6's process-reflection-generator notes that running `npm run generate:schema` was nearly missed during initial implementation; the touchpoint was flagged in the prompt but is mechanical and easy to skip when working under iteration pressure. The `schema-generation-invariant` lesson application caught it, but the friction is recurring across field-type tasks.
- **Combobox-vs-Select primitive availability check**: wpi-6-6's Primitive-Availability-Check procedure had to be exercised because `src/components/ui/combobox.tsx` does not exist in this codebase (only `combobox-select.tsx`, a hybrid). The fallback to Select is canonical, but the friction recurs every time a new compound field is added — the prompt's mechanical `ls` check is the right primitive but the result was non-trivial.

#### Effective Patterns

- **`handoff-runtime-read` as the universal mitigation for static-context drift.** Every Phase 6 task applied this lesson and recorded the targeted reads in the process-reflection. The pattern continues to demonstrate value across phases.
- **Test-flips-not-deletes for contract-shift remediations.** wpi-6-4's HelpersTest.php updates renamed three existing tests (e.g., `test_wce_text_strips_form_elements_in_kses_context` → `test_wce_text_preserves_form_elements`) and flipped the assertions rather than deleting them. The audit trail is preserved (future readers see that the contract was deliberately flipped, not silently changed).
- **Independent-fixture re-runs for browser validation.** wpi-6-7's evaluator created its own fixture post (341) separate from the generator's (339). Cross-evaluator agreement on five scenarios is stronger evidence than generator-self-confidence alone.
- **vi.hoisted + module-level mock constants discipline.** wpi-6-5 and wpi-6-6 both applied `vi-hoisted-for-vi-mock-factory` (weight 2) and `mock-referential-stability` (weight 3) successfully — Vitest mocks are stable across re-renders, and no ReferenceError surfaces.

#### Prompt Improvement Recommendations

- **Static-context line numbers should be marked "approximate" in task-creation templates.** Recommend `templates/generator/general.md` add a one-line note in the prompt-design section: "When citing file:line locations in the prompt body, append '(verify at runtime — line numbers approximate)' so generators apply `handoff-runtime-read` discipline without ambiguity." Supporting evidence: wpi-6-2, wpi-6-4, wpi-6-6 process-reflections.
- **5-touchpoint checklist should include a `npm run generate:schema && git status` callout.** Recommend `templates/generator/react-component.md` add an explicit "after-touchpoint-5 validation" step that runs `npm run generate:schema` and confirms the resulting diff is mechanical-only via `git status`. Supporting evidence: wpi-6-6 process-reflection-generator's mention of nearly missing schema regen.
- **Primitive-availability check should be wrapped in a script.** The mechanical `ls src/components/ui/combobox.tsx` check could be a small shell snippet baked into the react-component.md generator template (e.g., `if [ ! -f src/components/ui/combobox.tsx ]; then echo "FALLBACK: use Select"; fi`). The friction is low but recurring.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

| Task | Prescribed | Applied (claimed) | Code Evidence | Verdict |
|------|------------|-------------------|---------------|---------|
| wpi-6-1 | (none) | (none) | n/a | n/a |
| wpi-6-2 | wp-cross-plugin-hook-contract | wp-cross-plugin-hook-contract, premium-suite-default-test, handoff-runtime-read | Cross-plugin route-pattern collision sweep executed (`rg -F "register_rest_route(self::NAMESPACE, '/shortcodes" site/web/app/plugins/wp-component-editor/` returned zero) — verifiable in generator-result-1.md Notes. Permission docblock broadened to name ShortcodeField rationale (iter 2). | Applied ✓ |
| wpi-6-3 | wp-cross-plugin-hook-contract | wp-cross-plugin-hook-contract, handoff-runtime-read, premium-suite-default-test, fix-all-errors | The `isPremiumPluginActive()` seam is gated; merge is additive; premium-absent path is byte-identical to pre-task; cross-plugin boundary explicitly documented in handoff. The lesson's "free→premium-imports-free with constructor injection or per-WP registry" framing applies — wpi-6-3 is the file-system-based variant (free plugin scans premium's directory). | Applied ✓ |
| wpi-6-4 | acceptance-criteria, live-user-reproductions-belong-to-agent-browser-not-playwright, test-failures-never-out-of-scope | All three plus handoff-runtime-read, agent-git-discipline, fix-all-errors, acceptance-criteria-supersedes-test-pinning | Browser validation reached functional CF7 submission (Phase 2 of evaluator); tests flipped not deleted; the wpi-3-1 test pin overridden by the wpi-6-4 fix; all 452 + 243 PHP tests pass. | Applied ✓ |
| wpi-6-5 | mock-referential-stability | mock-referential-stability, vi-hoisted-for-vi-mock-factory, wp-apifetch-parse-false-rejects, handoff-runtime-read | Module-level response constants (`SHORTCODES_BODY`, `SHORTCODES_RESPONSE`, `ERROR_500_RESPONSE`) used; `mockApiFetch` declared via `vi.hoisted`; `parse: false` with Response-discrimination tested. | Applied ✓ |
| wpi-6-6 | barrel-files | barrel-files, feature-flag-constants-live-in-two-places, schema-generation-invariant, vi-hoisted-for-vi-mock-factory, mock-referential-stability, handoff-runtime-read, test-failures-never-out-of-scope | Direct import `import('./ShortcodeField')` — no barrel; `__FEATURE_FIELD_SHORTCODE__` declared in `.d.ts` AND `vite.config.ts` define; schema regenerated and confirmed via grep; test mocks use vi.hoisted; pre-existing 14-file ReferenceError fixed under test-failures discipline. | Applied ✓ |
| wpi-6-7 | acceptance-criteria, live-user-reproductions-belong-to-agent-browser-not-playwright | Both plus build-step-before-browser-validation, agent-git-discipline | Scenario 5 exercised functional submission (not just render-check); `npm run build:premium` run before browser scenarios; live agent-browser session against premium Docker site; no Playwright spec authored. | Applied ✓ |

All prescribed lessons applied across all tasks. Self-reports match code evidence. No discrepancies found between claimed application and observable artefacts.

### Suggested Actions

- **No new lessons recommended.** The existing lesson corpus covers every pattern observed across Phase 6 — the recurring patterns (handoff-runtime-read, test-flips-not-deletes, vi.hoisted, mock referential stability) all have existing lessons that were correctly applied.

- **Weight adjustment candidate (informational, not blocking): `wp-cross-plugin-hook-contract` (currently 3) was applied across two Phase 6 tasks (wpi-6-2, wpi-6-3) successfully and is now a load-bearing primitive for cross-plugin field-type discovery. Combined with its origin in pa-1-* and its application in ifm-6-1 (constructor-injection sub-pattern), this is the third+ spec in which it has guided correct implementation. A future review could justify bumping it from 3 (established) to 4 (core). Not bumping in this review because: (a) two applications in one phase is reasonable but not yet "recurring across multiple specs"; (b) the constructor-injection sub-pattern added in ifm-6-1 already broadened the lesson's scope to handle this Phase's variant. Recommend revisiting the weight bump at the full-spec review (wpi-review-full) when the cross-spec evidence base is broader.

- **Documentation drift candidate: `mock-referential-stability` and `vi-hoisted-for-vi-mock-factory` are both being applied in tandem on every new Vitest file that mocks a hook (wpi-6-5, wpi-6-6, and prior Phase 5 tasks).** Consider whether these should be merged or whether one is implicitly the other's prerequisite. Not recommending a merge in this review — the two address subtly different failure modes (stable references vs. hoisting timing) — but flagging for future template-maintenance attention.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**wpi-6-1** (general.md generator): Prompt effectiveness was high. The sequencing discipline (FIELD_GROUPS before YAMLs) was followed exactly; no per-field override drift in free.yaml; the Vitest baseline failure (`feature-flags.test.ts`) was a *latent* gap not caught at wpi-6-1's evaluator. The evaluator did not run Vitest (test validation was correctly marked not-applicable per the validations array), so the missing test expectations slipped through. This is a Process Observation, not a prompt defect — the validations array correctly excluded Vitest.

**wpi-6-2** (general.md generator): The cross-plugin route-pattern collision sweep was load-bearing and the prompt called it out explicitly. The iteration-1 docblock finding (permission docblock did not cover ShortcodeField rationale) was caught by the evaluator and resolved in iteration 2 — the iteration cycle worked as designed.

**wpi-6-3** (general.md generator): The cross-plugin merge architecture was implemented with protected seams matching the existing AdminPages pattern. No iteration cycle required. The three new PHPUnit tests cover the canonical happy-paths and the collision path but miss the malformed-YAML edge case (Finding M4).

**wpi-6-4** (general.md generator + deviation.md documentation): The pre-resolved compose-helper design and the test-flips-not-deletes discipline both landed correctly. The PHP 8.2 array-cast deviation (compose returns `''` instead of attempting `(string) $array`) is strictly better than the prompt's anticipated behaviour; the generator's adaptive decision is auditable in the deviation handoff. The browser validation reached functional submission.

**wpi-6-5** (general.md generator): The hook implementation cleanly mirrored the prescribed `usePostSearch` pattern. The orchestrator fix (baseline feature-flags test) was correctly scoped and documented as a budget-counted deviation. The 5-scenario Vitest suite is complete.

**wpi-6-6** (react-component.md generator + deviation.md documentation): The 5-touchpoint discipline landed atomically. The iteration-1 findings (fieldValue referential stability, static fireEvent import) were caught and resolved cleanly. The Combobox-vs-Select primitive-availability check was correctly executed; the Select fallback is documented as a deviation.

**wpi-6-7** (general.md generator): Browser-only validation against live Docker; five scenarios all passed with functional CF7 submission. The Option A Sage fixture edits were pre-approved and documented. Cross-evaluator agreement on independent fixtures (339 vs 341) strengthens the verdict.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|---------------|----------------|---------------------|
| wpi-6-1 | templates/base/standard-pipeline.yaml | 12 | Generator: general.md (config-file edits); evaluator manifest-inspection substitutes for absent Vitest |
| wpi-6-2 | templates/base/standard-pipeline.yaml | (manifest details in handoffs/index.yaml) | Generator: general.md; iter 2 docblock broadening |
| wpi-6-3 | templates/base/standard-pipeline.yaml | (manifest details in handoffs/index.yaml) | Generator: general.md; protected-seams pattern for cross-plugin test isolation |
| wpi-6-4 | templates/base/standard-pipeline.yaml | 16 | Generator: general.md (mixed scope); Documentation: deviation.md (cross-phase remediation) |
| wpi-6-5 | templates/base/standard-pipeline.yaml | (manifest details in handoffs/index.yaml) | Generator: general.md; orchestrator-applied baseline-test fix |
| wpi-6-6 | templates/base/standard-pipeline.yaml | 17 | Generator: react-component.md; Documentation: deviation.md (architectural-latitude) |
| wpi-6-7 | templates/base/standard-pipeline.yaml | 15 | Generator: general.md (browser-only); Documentation: deviation.md (Option A Sage fixture edits) |

### Pattern Observations

- **Customisation candidates**: No template needed customisation in 2+ tasks beyond what's already canonical. The Phase 6 customisations were predominantly task-specific (root-cause analysis for wpi-6-4, 5-touchpoint checklist for wpi-6-6, fixture-provisioning options for wpi-6-7).
- **Context removal candidates**: No context files appeared unused in 2+ tasks. The runtime-read pattern means generators are reading files at execution time rather than relying on static context, which makes the "context unused" finding moot for most files.
- **Optional step candidates**: No pipeline steps were skipped in 2+ tasks. Every Phase 6 task ran generator → evaluator → documentation in full.
- **Handoff format candidates**: No handoff formats caused downstream confusion. The progress-session format scaled well across deviation, validation, and standard task types.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/generator/general.md` (or all generator templates)
- **Change**: Add a one-line note in the prompt-design section: "When citing file:line locations in the prompt body, append '(verify at runtime — line numbers approximate)' so generators apply `handoff-runtime-read` discipline without ambiguity."
- **Evidence**: wpi-6-2, wpi-6-4, wpi-6-6 all reported static-context line drift that runtime-reads caught. The pattern is recurring across phases of this spec.
- **Rationale**: Disambiguates static-context line numbers as advisory rather than authoritative, reducing time spent on offset corrections at runtime.

**Recommendation 2** (priority: medium)
- **Template**: `templates/generator/react-component.md`
- **Change**: Add an explicit "after-touchpoint-5 validation" step in the new-field-type discipline section: run `npm run generate:schema && git status` and confirm the schema diff is mechanical-only.
- **Evidence**: wpi-6-6's process-reflection-generator notes that schema regeneration was nearly missed during initial implementation.
- **Rationale**: Mechanical-but-easy-to-forget steps benefit from explicit "after X, run Y" reminders that don't depend on the generator recalling the discipline from the lesson alone.

**Recommendation 3** (priority: low)
- **Template**: `templates/review/phase-review.md`
- **Change**: Add a brief "trust-model-decisions" appendix-suggestion to the phase-specific adaptation section, naming when render-time security gates are removed or weakened.
- **Evidence**: wpi-6-4 removed `wp_kses_post` from `wce_text()` — a trust-model decision with cross-cutting impact that this review surfaces in Appendix F. Without the appendix pattern, the trust-model decision could be subsumed under a single Code Finding instead of receiving the audit treatment it warrants.
- **Rationale**: Trust-model decisions deserve their own narrative thread in the review report (not subsumed under a single Code Finding). Future specs touching security boundaries will benefit from a canonical appendix shape.

**Recommendation 4** (priority: low)
- **Template**: `templates/generator/general.md` (or task-creation prompts that involve REST + TanStack hook pairing)
- **Change**: Add a note about TanStack Query `staleTime` defaults — when a query is finite-list and rarely-changes (registered shortcodes, post types, taxonomies), the inherited 30s default is wasteful. Recommend setting an explicit longer staleTime (5min+) or marking the query as "background-refetch-disabled".
- **Evidence**: Finding M1 in this review. Future hook tasks could pre-empt this with prompt-level guidance.
- **Rationale**: A 30s default is right for search-driven infinite queries (M5's PostObject/Taxonomy/User hooks). It's wrong for finite-list metadata queries. The distinction deserves prompt-time naming so generators choose the right default.

**Recommendation 5** (priority: low)
- **Template**: `templates/generator/general.md`
- **Change**: When adding tests for a new cross-plugin merge feature, add a "malformed-input edge case" test to the prescribed test list. The pattern `test_skips_malformed_input` is canonical and easy to add at the same time as the happy-path tests.
- **Evidence**: Finding M4 in this review — AdminPagesTest.php covers happy paths and collision but not malformed YAML.
- **Rationale**: The malformed-input path is exercised by production code (try/catch around YAML parse) but has no test. Adding it to the prescribed test list prevents the regression-not-caught-by-tests scenario.

---

## Phase 6-Specific Analyses

### Appendix A — Cross-Phase Remediation Audit (wpi-6-4 vs wpi-3-1)

All five audit checks pass:

- **wp_kses_post removed from helpers.php**: `rg -F 'wp_kses_post' site/web/app/plugins/wp-component-editor/includes/helpers.php` returned ZERO matches. Verified.
- **HelpersTest.php tests flipped, not deleted**: `test_wce_text_strips_form_elements_in_kses_context` was renamed to `test_wce_text_preserves_form_elements` (assertion inverted: `assertStringContainsString('<form', $result)` instead of stripped). The original docblock is replaced with a regression-sentinel docblock naming the wpi-6-4 fix. Two other tests similarly flipped (`test_wce_text_strips_disallowed_tags` → `test_wce_text_preserves_script_tags`; `test_wce_text_preserves_allowed_inline_elements` → `test_wce_text_preserves_html_unchanged`). All three preserve audit-trail signal.
- **wce_compose_shortcode_value present + escapes attributes**: helpers.php lines 13–61. Keys via `sanitize_key()`, values via `esc_attr()`. The non-shortcode-array branch returns `''` (PHP 8.2 array-cast safe). Optional content branch produces correct enclosing vs self-closing shortcode strings.
- **spec.md A7 row appended with dated remediation note**: A7's Outcome cell ends with "Post-Phase-3 audit (2026-05-25, during wpi-6-3 task creation) discovered that wce_text's wp_kses_post call stripped CF7's <form> output at render time... The original A7 confirmation (no theme calls do_shortcode directly) is unaffected by this remediation." Date present, remediation acknowledged.
- **wpi-6-7 browser test confirms CF7 forms render as functional `<form>` elements**: Scenario 4 (published frontend) confirmed `<form>` element + four input fields + Submit button via snapshot. Scenario 5 (functional submission) reached CF7's AJAX handler and got "email delivery failed" — confirming the form is markup-AND-behaviour equivalent to hand-authored shortcode.

No gaps. Cross-phase remediation is complete and auditable.

### Appendix B — Cross-Plugin Field-Type Discovery Architecture Audit (wpi-6-3)

**Architectural soundness**: The `is_plugin_active()` gate is sufficient to keep the dependency conditional. The premium-absent path is byte-identical to pre-task: `$premiumActive` returns false, `loadFieldTypes()` returns `$freeResults` immediately, no merge logic runs. The cache key encodes both directory paths so cache correctly invalidates if premium activation state changes mid-request.

**Scalability**: When a second premium field type is added post-Phase-6, the merge architecture extends cleanly: a new premium YAML in `configs/field-types/` is automatically picked up by the existing `scanFieldTypesDirectory()` call. No registry pattern is required for the file-system-based discovery. However: if the project grows to N premium plugins each contributing field types, the file-system scan becomes O(N directories) and a registry-via-WP-filter pattern (canonical `wp-cross-plugin-hook-contract`) would scale better. For the current two-plugin contract (free + premium), the file-system pattern is adequate.

**Test coverage**: The three PHPUnit tests cover absence, presence, and collision. Missing: malformed-YAML edge case (Finding M4). Adding it is proportionate; the absence is a Medium finding, not a blocker.

No architectural reshape warranted at this phase. The pattern could be codified as a template variant in Section 3 if future specs add similar cross-plugin discovery surfaces.

### Appendix C — New-Field-Type 5-Touchpoint Completeness (wpi-6-6)

All touchpoints verified:

- **Touchpoint 1 — FieldType union**: `src/types/index.ts` includes `| 'shortcode'` in the union. Verified.
- **Touchpoint 2 — SectionConfigField variant**: `src/types/index.ts` includes `| BaseFieldConfig & { type: 'shortcode'; placeholder?: string }` discriminated union variant. Verified.
- **Touchpoint 3 — LAZY_FIELD_COMPONENTS guarded by `__FEATURE_FIELD_SHORTCODE__`**: `src/components/fields/FieldRenderer.tsx:129-133` includes the feature-flag guard block. Direct import path (no barrel). Verified.
- **Touchpoint 4 — ALL_KNOWN_FIELD_TYPES set entry**: `src/components/fields/FieldRenderer.tsx:158` includes `'shortcode'`. Verified.
- **Touchpoint 5 — schemas regenerated**: `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` contains `"const": "shortcode"`. Verified.
- **Bonus — COMPOUND_FIELD_TYPES**: `src/components/fields/FieldRenderer.tsx:143` includes `'shortcode'` with comment `// Stores { tag, atts, content? } — wpi-6-6`. Verified.
- **Ambient .d.ts entry**: `vite-plugins/feature-flags.d.ts` includes `declare const __FEATURE_FIELD_SHORTCODE__: boolean`. Verified.
- **vite.config.ts define-block entry**: `vite.config.ts` includes `__FEATURE_FIELD_SHORTCODE__: 'true'` in the define block. Verified.

No missing touchpoints. The discipline is complete and the pattern matches the `__FEATURE_FIELD_GLOBAL_SECTION__` precedent.

### Appendix D — Bundle Tree-Shake Verification

Both `npm run build:free` and `npm run build:premium` re-run independently for this review.

**Free dist** (`site/web/app/plugins/wp-component-editor/dist/assets/*.js`):
```
rg -F 'ShortcodeField' -g '*.js' site/web/app/plugins/wp-component-editor/dist/
(zero matches)
```
PASS — symbol absent from free build .js output. (Matches in .map files are sourcemap residue, expected and harmless; they do not affect the runtime bundle.)

**Premium dist** (`site/web/app/plugins/wp-component-editor-pro/dist/assets/*.js`):
- `ShortcodeField-2-btITOU.js` (8.15 kB) is present as its own chunk.
- `main-DhcudL01.js` contains the lazy-import reference: `() => __vitePreload(() => import("./ShortcodeField-2-btITOU.js"), ...)`.
- The chunk's source contains the `ShortcodeField` function definition.

PASS — symbol included in premium build as a lazy chunk, consistent with the `__FEATURE_FIELD_GLOBAL_SECTION__` pattern.

**Verdict**: Tree-shake invariant satisfied in both directions. No symbol leak.

### Appendix E — Assumption Validation Log Closure (A4, A6, A7)

- **A4** (premium feature-flag system gates new field types like existing ones): Status `Confirmed`. Validated When: `Phase 6 (wpi-6-6)`. Validation Method: Tree-shake check confirms ShortcodeField absent from free dist; present in premium dist. Outcome: explicit confirmation that pattern matches GlobalSectionField. **Verified.**
- **A6** (freeform key/value attribute editor is sufficient v1 UX): Status `Confirmed`. Validated When: `Phase 6 (wpi-6-7)`. Validation Method: Live agent-browser session walked through the freeform editor; verdict captured in wpi-6-7 generator handoff. Outcome: explicit confirmation with future-refinement notes (attribute autocomplete, friendly labels) as nice-to-haves but not blockers. **Verified.**
- **A7** (no theme's existing Blade calls `do_shortcode()` already): Status `Confirmed`. Original confirmation in Phase 3 (wpi-3-2) stands. The Outcome cell now includes the appended remediation acknowledgement dated 2026-05-25 naming the wpi-6-4 fix. **Verified.**

All three rows closed. No drift to Pending. No Medium finding warranted on the assumption log.

### Appendix F — Trust-Model Disposition (wpi-6-4 wp_kses_post removal)

wpi-6-4 removed `wp_kses_post` from `wce_text()`, shifting the render-time trust model from "render-time sanitisation as a defence-in-depth gate" to "render-time pass-through matching WP core's `the_content` semantics."

**Defensibility assessment**: The decision is defensible.

- **WP core parallel**: `the_content` filter chain runs `do_shortcode` at priority 11 with NO render-time kses sanitisation. Render-time kses contradicted the canonical contract.
- **Save-time gate is canonical**: `content_save_pre → wp_filter_post_kses` runs for users without `unfiltered_html` capability. By the time `wce_text()` receives the value, WP has already decided what to store. `wce_text` is not the security boundary.
- **Editor-content trust model**: The field is trusted-editor-content. Editors with `edit_posts` cap are explicitly trusted with HTML (documented as the Phase 3 trust-model decision; matches WP convention).
- **Opt-in stricter sanitisation available**: The `wpce_text_value` filter preserves theme-side override capability. A theme requiring stricter render-time sanitisation can `add_filter('wpce_text_value', fn($html) => wp_kses($html, $custom_allowlist));`.

**Disposition recommendation**: Status quo (option 1) — keep as-is.

The alternatives are evaluated:

- **Add a Setting (admin toggle)**: Adds UI complexity for a contract that should match WP core's default. Operators who want render-time kses can already achieve it via `wpce_text_value`.
- **Per-field flag**: Adds field-config complexity. The current trust model is uniform across text/textarea/wysiwyg/shortcode; adding per-field opt-in/opt-out fragments the contract.
- **Stricter default + opt-out**: Reinstating kses with a permissive allowlist that includes `<form>` and `<input>` re-introduces the failure mode wpi-6-4 fixed. CF7's output cannot be enumerated in an allowlist robustly (CF7 may add new tags in future versions; an exhaustive allowlist becomes maintenance debt).

**Recommendation**: Surface the trust-model decision in the operator-facing docs (Finding M5). No code change recommended.

### Appendix G — CF7 Functional Submission Evidence (wpi-6-7)

- **Scenario 5 attempted, not just markup-present**: wpi-6-7's generator and evaluator both exercised functional form submission. The CF7 form was filled with test data, the Submit button was clicked, and CF7's AJAX handler returned a response.
- **Submission outcome documented**: Both runs returned CF7's "There was an error trying to send your message. Please try again later." response. This is CF7's standard mail-delivery error message (the Docker dev env has no outbound SMTP), and per the task prompt is the PASS condition — it proves CF7's AJAX handler was reached and processed the request end-to-end.
- **Screenshot evidence present**: 
  - Generator's: `checkpoint-05-cf7-submitted.png` (numbering offset — generator counted from 1 across 5 scenarios; prompt template used 4 numbered checkpoints).
  - Evaluator's: `checkpoint-04-cf7-submitted.png` (matches the prompt's expected name).
  - Both show the filled form + CF7's error response.

The Phase 6 acceptance criterion ("rendered output matches what a hand-authored shortcode of the same shape would produce") is met at the strongest level (functional-equivalent, not just markup-equivalent).

---

## Recommendation: APPROVE

Phase 6 ships the premium shortcode field type end-to-end with:

- All 5-touchpoint integrations complete (+ COMPOUND_FIELD_TYPES bonus + ambient .d.ts + define block) — verified independently in Appendix C.
- Bundle tree-shake correct in both directions (zero ShortcodeField leak into free build) — verified independently in Appendix D.
- All three Assumption Validation Log rows closed (A4, A6, A7) — verified in Appendix E.
- CF7 functional submission proven end-to-end via two independent agent-browser fixtures (339 + 341) — verified in Appendix G.
- Cross-phase remediation of wpi-3-1's wp_kses_post bug completed cleanly with regression-sentinel tests and dated spec.md acknowledgement — verified in Appendix A.
- All validations green: type-check, lint, Vitest (130 files, 2034 tests), PHP free (452 tests, 1 pre-existing skip), PHP premium (243 tests), build:free, build:premium.
- All prescribed lessons applied with auditable evidence; all six unique lessons demonstrated application that matches the code.
- Three deviations recorded, all pre-approved and budget-counted appropriately.

No Critical findings. No High findings. Five Medium findings (M1–M5) and five Low findings (L1–L5) — all are quality-of-life improvements rather than correctness blockers. The Medium findings are:

- M1, M2, M3: TanStack Query configuration tuning for the finite-list shortcodes hook (staleTime, retry, loading vs isLoading) — UX/performance class.
- M4: Missing malformed-YAML edge-case test in AdminPagesTest.php — test-coverage class, branch is correct in production code but untested.
- M5: Trust-model decision in wce_text deserves operator-facing documentation surface — discoverability class.

None of the Medium findings warrant blocking the phase merge. They are appropriate review-fix candidates if the user wishes to apply them, or they can be deferred to a follow-up pass.

**Recommendation: APPROVE.**
