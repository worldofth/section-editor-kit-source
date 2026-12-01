# Code Review: starterkit-themes - Phase 2: Runtime Google Maps key

## Summary

Phase 2 converts the Google Maps API key + Map ID from build-time `import.meta.env.VITE_GOOGLE_MAPS_*` constants into a runtime channel fed by an editable WordPress setting, so no key is ever compiled into the free bundle. Two tasks delivered it:

- **skt-2-1 (PHP)** adds a new `SEK\Settings` class registering the `sek_google_maps` array option (`api_key` + `map_id`) via the WordPress Settings API as a submenu under the existing `sek-config` menu, with a defensive `sanitize_callback`, a static `getGoogleMapsConfig()` getter, and both `data-cms` emitters (`MetaBox.php` post-editor and `AdminPages.php` config-editor) threading `googleMapsKey`/`googleMapsMapId` into the runtime payload as always-present strings.
- **skt-2-2 (React/TS)** extends `CmsData`/`CmsContextValue` with the two fields, populates them in `WordPressProvider`'s `contextValue` memo (and its dependency array), and rewires the three build-time reads: `GoogleMapsProvider` reads the key via `useCms()`; `MapField`/`LocationField` `*Inner` read the map-id via `useCms()`. The old build-time consts were deleted and the placeholder string repointed from `.env` to the new settings page.

An orchestrator remediation commit (b1647347) fixed a Phase-1 test-drift regression (4 stale `feature-flags.test.ts` free-profile expectations) surfaced during skt-2-2's evaluation.

The end-to-end channel is intact and browser-verified in both the key-set and key-unset states, with a clean-rebuild bundle-content check confirming zero `VITE_GOOGLE_MAPS` remnants. Assumption A7 is correctly closed. No key ships in the free build. One Low finding (a now-dead `.env.example` entry) and no Critical/High/Medium findings.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/.../section-editor-kit/includes/Settings.php` | +161 (new) | PASS |
| `site/.../section-editor-kit/includes/MetaBox.php` | +8 | PASS |
| `site/.../section-editor-kit/includes/AdminPages.php` | +8 | PASS |
| `site/.../section-editor-kit/includes/Strings.php` | +39 | PASS |
| `site/.../section-editor-kit/section-editor-kit.php` | +3 | PASS |
| `site/.../section-editor-kit/tests/SettingsTest.php` | +87 (new) | PASS |
| `site/.../section-editor-kit/tests/MetaBoxTest.php` | +48 | PASS |
| `site/.../section-editor-kit/tests/AdminPagesTest.php` | +49 | PASS |
| `src/contexts/CmsContext.tsx` | +8 | PASS |
| `src/contexts/WordPressProvider.tsx` | +17/-2 | PASS |
| `src/components/maps/GoogleMapsProvider.tsx` | +2/-3 | PASS |
| `src/components/fields/MapField.tsx` | +4/-3 | PASS |
| `src/components/fields/LocationField.tsx` | +4/-3 | PASS |
| `src/strings/fields.ts` | +1/-1 | PASS |
| `src/test/TestCmsProvider.tsx` | +8 | PASS |
| `src/components/fields/MapField.test.tsx` | test wrapper | PASS |
| `src/components/fields/LocationField.test.tsx` | test wrapper | PASS |
| `ComponentSelectorModal.test.tsx`, `GlobalSectionField.test.tsx`, `CmsContext.test.tsx`, `WordPressProvider.test.tsx`, `useGlobalSectionOrphanReconciliation.test.tsx` | +2 each | PASS (mechanical literal-object fix) |
| `vite-plugins/feature-flags.test.ts` | +/- (b1647347) | PASS (Phase-1 drift remediation) |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Zero errors (after the five forced literal-object fixes). |
| Lint | N/A | No lint config in scope for either task (PHP CS not gated here; no TS lint step). |
| Tests | PASS (with a flagged out-of-scope residue) | PHP: free 490 / premium 257 clean (skt-2-1). JS: 133 test files / 2111 tests pass; the 4 `feature-flags.test.ts` failures were a Phase-1 regression fixed in b1647347; 1 unrelated `scripts/design-motion.test.ts` failure (marketing-website Astro build artifact, different subsystem) remains flagged out of scope for this plugin spec. |
| Build | PASS | Both `build:free` and `build:premium` rebuild clean from a deleted `dist/`; deterministic content hashes; bundle content carries runtime `googleMapsKey` reads and zero `VITE_GOOGLE_MAPS` remnants. |

I independently re-ran the load-bearing residue grep: `rg -n 'VITE_GOOGLE_MAPS' src/` returns zero matches, and no `import.meta.env` read remains under `src/components/fields/` or `src/components/maps/`. The `scripts/design-motion.test.ts` failure is correctly dispositioned as a pre-existing cross-subsystem residue, consistent with the `test-failures-never-out-of-scope` lesson's boundary (it is not a regression introduced by this phase and belongs to the marketing-website Astro subsystem, not the plugin build).

## What's Good

- **The full runtime channel is genuinely wired end-to-end.** Both `$cmsData` emitters carry the fields (not just one — the `AdminPages` config-editor site was not forgotten); `main.tsx` parses the whole `data-cms` payload into `CmsData` with no field whitelist, so the values flow straight through; `WordPressProvider` populates `contextValue` AND lists both new fields in the `useMemo` dependency array (the classic stale-value trap was avoided); and all three consumers read via `useCms()` at the correct scope (key in `GoogleMapsProvider`'s body, map-id in each `*Inner` body). This is the highest-value correctness check in the phase and it holds cleanly.
- **No key ships in the free build.** The three build-time consts are deleted; a clean-rebuild bundle-content grep confirms zero `VITE_GOOGLE_MAPS` and a present `googleMapsKey` runtime read in both profiles' bundles.
- **Clear degrade-when-unset behaviour, browser-verified in both states.** `GoogleMapsProvider`'s `if (!apiKey)` placeholder branch is preserved; the placeholder string now points at "Config Editor → Google Maps" instead of `.env`; `mapId = googleMapsMapId || 'DEMO_MAP_ID'` preserves the empty fallback. The skt-2-2 evaluator captured both screenshots (`checkpoint-01-map-field-key-set.png`, `checkpoint-02-map-field-key-unset.png`).
- **Defensive, well-documented PHP.** The `sanitize` callback always returns the full `['api_key', 'map_id']` shape through `sanitize_text_field`, so a partial POST cannot corrupt the option; the getter defensively coerces non-array/missing sub-keys to `''`; the settings page gates on `manage_options` (both the submenu registration and a `wp_die` guard in `renderSettingsPage`), uses the standard `settings_fields`/`options.php` envelope (no hand-rolled nonce), and every echo is escaped (`esc_html`/`esc_attr`). The iter-1 browser gap (missing `settings_errors()`) was caught and fixed in-scope.
- **Correct A7 disposition across the two tasks.** skt-2-1 recorded a partial advancement (status left `Pending`, grounded evidence in the Outcome cell) and skt-2-2 flipped A7 to `Confirmed` only once browser evidence for both runtime pickup and placeholder existed. spec.md's AVL row A7 reflects this accurately with a substantive Validation Method and Outcome.
- **Disciplined bundle-rebuild evidence.** The evaluator did not trust the generator's own rebuild; it deleted both `dist/` directories and rebuilt from clean, then used a bundle-content grep as the load-bearing freshness signal (the correct move once it recognised the deterministic hash was identical).

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — `.env.example` still documents the now-dead `VITE_GOOGLE_MAPS_KEY` build-time variable.**
`.env.example:1` (a git-tracked file) still contains `VITE_GOOGLE_MAPS_KEY=`. After this phase, nothing in `src/` reads that variable — the key is sourced exclusively from the runtime `sek_google_maps` option. The `.env.example` entry is now misleading: a developer following it would set a variable that has no effect. The refactors-replace cleanup was complete inside `src/` (verified zero matches) but did not extend to the example env file.
- **Failure scenario**: A developer cloning the repo reads `.env.example`, sets `VITE_GOOGLE_MAPS_KEY`, and expects Maps to work in the editor; it does not, because the app now reads the WordPress setting. Wasted debugging cycle, no functional break.
- **Note (not a finding)**: The local `.env` on disk does contain a real-looking key value, but `.env` is git-ignored (`git check-ignore .env` → match; `git ls-files` → untracked), so this is not a committed-secret exposure. It is now simply dead configuration. The fix for L1 is to remove (or comment as deprecated) the `VITE_GOOGLE_MAPS_KEY` line in the tracked `.env.example`; the untracked `.env` can be left to the developer.
- **Severity rationale**: Low — documentation staleness with no runtime or security impact (the variable is unread and the key is not in the repo).

### Process Observations

#### Common Friction Points

- **Stale repo-root `dist/assets/` assumption in the bundle-rebuild instructions (skt-2-2 evaluator).** The evaluator prompt's Phase 2a snippet referenced a repo-root `dist/assets/main-*.js` that no longer exists after the no-dev-harness removal; the real per-profile outputs are `site/web/app/plugins/section-editor-kit/dist/assets/` (free) and `.../section-editor-kit-pro/dist/assets/` (premium). The evaluator adapted correctly but flagged this as a recurring cost "for every task with a browser-validation phase until fixed at the template level." Routed to Section 3 Recommendation 1.
- **Interface-extension blast radius beyond the task's runtime-read list (skt-2-2 generator).** Making `googleMapsKey`/`googleMapsMapId` required on `CmsData`/`CmsContextValue` broke type-check in five test files that construct these interfaces as bare object literals (bypassing `TestCmsProvider`). Found via `type-check`, fixed mechanically. Routed to Section 3 Recommendation 3.
- **`sed` substring collision `render(` ↔ `rerender(` (skt-2-2 generator).** A bulk edit adding the `TestCmsProvider` wrapper to `render(...)` calls silently rewrote `rerender(...)` calls too; caught by a follow-up grep. Routed to Section 3 Recommendation 2.

#### Effective Patterns

- **`handoff-runtime-read` across an intra-phase dependency.** skt-2-1 emitted a "Contract for skt-2-2" heading plus a `COORDINATION-NOTE (open)` naming the successor; skt-2-2's generator runtime-read that handoff for the exact key names before editing. The contract matched exactly, so the React side wired first-try with no shape churn — a clean demonstration of the runtime-read handoff discipline for not-yet-executed predecessors.
- **Independent bundle-freshness verification.** The evaluator recognised that a hash-diff against a `dist/` the generator had already rebuilt is not a meaningful stale-vs-fresh signal, and substituted a delete-and-rebuild plus bundle-content grep. This is the correct interpretation of the `bundle-rebuild-precondition` lesson when the build is deterministic.
- **DOM-inspection over accessibility-tree snapshot for state differentiation.** The evaluator found `agent-browser eval` reading `outerHTML`/text nodes more reliable than the a11y snapshot for distinguishing the Google "AuthFailure" overlay from the app's own missing-key placeholder — a reusable technique for map-field state checks.

#### Prompt Improvement Recommendations

See Section 3. The three actionable prompt/template changes are: (1) fix the stale `dist/assets/` path in the evaluator bundle-rebuild snippet [medium], (2) add a substring-collision caution when bulk-editing `render(` sites in files containing `rerender(` [low], and (3) add an "extend a widely-consumed interface → grep for all literal construction sites beyond the runtime-read list" step to the react-component generator [medium].

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**skt-2-1** — Prescribed: `premium-suite-default-test`, `test-failures-never-out-of-scope`.
- `premium-suite-default-test`: Self-reported applied; code evidence confirms — the change is free-plugin-only, and both PHPUnit suites (free 490 / premium 257) ran on every cycle. Effective (preventive; the free addition provably did not break premium).
- `test-failures-never-out-of-scope`: Self-reported applied; code evidence confirms — the iter-1 browser failure (missing `settings_errors()`) was fixed in-scope in iter-2 rather than deferred. Effective, directly load-bearing to the iteration cycle.

**skt-2-2** — Prescribed: `bundle-rebuild-precondition-for-typescript-regressions` (w5), `mock-referential-stability` (w3).
- `bundle-rebuild-precondition-for-typescript-regressions`: Self-reported applied; code/handoff evidence confirms — the browser check was deferred to the evaluator, which rebuilt from a deleted `dist/` before observing. The one wrinkle: the lesson's canonical evidence is a `main-*.js` hash *transition*, but here the hash was *identical* before/after (deterministic build, generator already rebuilt). The evaluator did not force a false transition; it correctly recognised the identical hash as expected and used a bundle-content grep (`googleMapsKey` present, `VITE_GOOGLE_MAPS` absent) as the real freshness signal. The lesson was honoured in spirit; see the sharpening suggestion below.
- `mock-referential-stability`: Self-reported applied; code evidence confirms — `MapField.test.tsx`/`LocationField.test.tsx` already returned module-level constant references from their `useMap`/`useMapsLibrary` mocks; no new inline hook-return mocks were introduced, and the only change was wrapping `render()` in `TestCmsProvider`. Both suites ran sub-500ms with no hang. Effective (preventive).

No lesson was claimed-but-contradicted; no non-prescribed lesson was clearly violated. `fix-all-errors`/`test-failures-never-out-of-scope` also loaded implicitly on skt-2-2 (the five forced literal-object fixes were handled in-scope), consistent with the lessons' intent.

### Suggested Actions

- **Sharpen `bundle-rebuild-precondition-for-typescript-regressions` (no weight change).** The lesson's summary/detail should acknowledge that when Vite's content hashing is deterministic and the source was already rebuilt upstream, a before/after hash-*transition* will not appear — and that the correct fallback freshness signal is a **bundle-content grep** for the new runtime symbol plus an anti-grep for the removed build-time symbol. skt-2-2's evaluator derived this correctly on its own; codifying it prevents a future evaluator from either forcing a spurious edit to manufacture a hash change or mis-reading an identical hash as a stale bundle. Rationale: the identical-hash case is a real and recurring shape for this deterministic build, and the lesson currently implies a transition is always available.
- **No new lessons.** Nothing in this phase surfaced a pattern not already captured; the two prescribed lessons plus the runtime-read/handoff discipline covered the phase's risk surface.
- **No deprecations or merges.** Both prescribed lessons were prescribed and effective this phase.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**skt-2-1** (`generator/general.md` + `evaluator/php-evaluator.md` + `documentation/deviation.md`):
- **Prompt effectiveness**: High. The task-creation reasoning pinned a concrete steerable default (single `sek_google_maps` array option, Settings-API submenu, static getter reused by both emitters) to avoid churn on the open A7 design question while authorising a recorded departure. The generator implemented the pinned design verbatim with no deviation — the pinning worked as intended.
- **Prompt issues**: None material. The only iteration was a genuine UX gap (`settings_errors()`), not a prompt ambiguity; the evaluator's precise root-cause citation made iter-2 a single-shot fix.
- **Template catalogue usage**: `general.md` was used because no specialised WordPress-Settings-API generator template exists (the closest, `rest-endpoint-php.md`, is route-specific). The task author flagged a potential future Settings-API pattern but correctly held below the 3+ threshold. `deviation.md` was a reasonable hedge for the open design question even though no deviation ultimately occurred.
- **Validations accuracy**: `[php-test, browser]` was correct and complete — php-test exercised the getter/sanitize/emit; the browser check caught the `settings_errors()` gap that unit tests could not.

**skt-2-2** (`generator/react-component.md` + `evaluator/prompt.md` + `documentation/standard.md`):
- **Prompt effectiveness**: High. The pinned wiring (interface extension → `WordPressProvider` memo → `useCms()` reads) landed first-try per the generator's clean-runs note. The explicit call-out of the memo-dependency-array trap in both the generator and evaluator prompts is why the stale-value bug did not occur.
- **Prompt issues**: Two friction points traceable to prompts/templates — the stale `dist/assets/` path (Recommendation 1) and the missing interface-blast-radius step (Recommendation 3). A `sed` substring collision (Recommendation 2) was a generator tooling choice, not strictly a prompt defect, but is cheaply preventable.
- **Template catalogue usage**: `react-component.md` matched the `.tsx` work well; `standard.md` (not `deviation.md`) correctly reflected a constrained refactor. A prior authored-prompt review had already corrected a Medium accuracy issue (the "GoogleMapsProvider only rendered inside MapField/LocationField" claim was false — `AddressField` is a third caller); that correction held, and `AddressField` was correctly left unedited (it renders the provider for the key but has no map-id const, so it needed no change and reads the key transitively through the provider's `useCms()`).
- **Validations accuracy**: `[type-check, test, build, browser]` was correct and complete; the mandatory bundle-rebuild-before-browser sub-phase caught nothing broken but is the right gate for a `.tsx` runtime-behaviour change.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| skt-2-1 | `templates/base/standard-pipeline.yaml` | 5 (general.md adapted for WP Settings-API surface + dual-emit; open-A7-design hedge; php-evaluator both-suites + browser; deviation.md; no lessons) | None structural — generator followed pinned design; deviation.md carried no recorded deviation (acceptable hedge for the open design question). |
| skt-2-2 | `templates/base/standard-pipeline.yaml` | 5 (react-component.md adapted for runtime-config refactor; Predecessor-Output runtime-read; full-TS evaluator + mandatory bundle-rebuild; standard.md; two prescribed lessons) | One in-scope expansion (five literal-object test files fixed for the required-field interface change) recorded as a `budget_counted: false` deviation — mechanical, forced, not a template gap. |

### Pattern Observations

- **Customisation candidates**: None at the 2+ threshold this phase. skt-2-1's WordPress-Settings-API adaptation of `general.md` is a single occurrence; monitor whether Phase 4/5/6/7 add more settings surfaces before proposing a dedicated `settings-api-php.md` template.
- **Context removal candidates**: None. Neither task created static context files (both relied on the runtime-read list + verified-current source); nothing unused to remove.
- **Optional step candidates**: None skipped.
- **Handoff format candidates**: None — the skt-2-1 "Contract for skt-2-2" heading + `COORDINATION-NOTE (open)` was consumed cleanly by skt-2-2's runtime read; the handoff format worked exactly as designed.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/evaluator/prompt.md` § the bundle-rebuild (Phase 2a) sub-phase (and any spec-local `evaluator/prompt.md` that inherits it).
- **Change**: Replace the repo-root `dist/assets/main-*.js` reference with the actual per-profile outDir paths — `site/web/app/plugins/section-editor-kit/dist/assets/` (free) and `site/web/app/plugins/section-editor-kit-pro/dist/assets/` (premium) — and add a one-line note that the repo-root `dist/` is stale pre-no-dev-harness cruft. Additionally, note that when the content hash is unchanged (deterministic build already reflecting the edit), a **bundle-content grep** for the new runtime symbol + anti-grep for the removed symbol is the freshness signal to use instead of a hash transition (ties to the Section 2 lesson sharpening).
- **Evidence**: skt-2-2's evaluator process reflection and evaluator handoff both flagged the stale path and the "hash diff isn't meaningful here" adaptation; the reflection explicitly warns it "will recur for every task with a browser-validation phase until fixed at the template level."
- **Rationale**: Every future `.tsx`-touching task in this spec (Phases 5, 6) hits the same browser-validation gate; fixing the path once at the template removes a per-task adaptation cost and a source of confusion.

**Recommendation 2** (priority: low)
- **Template**: `templates/generator/react-component.md` § test-update guidance.
- **Change**: Add a caution: when bulk-editing `render(...)` call sites in a test file that also contains `rerender(...)`, anchor the match (`\brender\(` / negative lookbehind) or grep `rerender(<` afterward — `render(` is a substring of `rerender(` and a naive `sed` will corrupt the `rerender` calls (RTL's `rerender` takes no options argument).
- **Evidence**: skt-2-2 generator process reflection (`sed regex over-match`, count 1) — caught by a post-hoc grep, cost two extra Edit calls.
- **Rationale**: Cheap, concrete prevention of a silent test-corruption class that recurs whenever a context wrapper is bulk-added to field-component test suites (likely again in Phases 5/6).

**Recommendation 3** (priority: medium)
- **Template**: `templates/generator/react-component.md` § the interface/contract-extension guidance.
- **Change**: Add a step: when a task extends a widely-consumed interface (e.g. `CmsData`/`CmsContextValue`) with a **required** field, `rg` for all object-literal construction sites of that interface beyond the task's runtime-read list (test files frequently build these literals directly, bypassing the shared provider/factory), and fix them in-scope with sensible defaults matching the shared test factory.
- **Evidence**: skt-2-2 generator process reflection (`New required CmsData/CmsContextValue fields broke five test files`, count 5) — `TestCmsProvider` was not the only construction site; five literal-object test files broke type-check and were fixed mechanically.
- **Rationale**: Turns a reactive type-check-failure loop into a proactive grep, and makes the (correct) in-scope handling of the blast radius an expected step rather than a recorded deviation.

---

## Recommendation: APPROVE

Phase 2 fully satisfies its acceptance criteria. The runtime Maps-key channel is wired end-to-end and browser-verified in both the key-set and key-unset states; no key is compiled into the free bundle (verified independently — zero `VITE_GOOGLE_MAPS` in `src/` and in both rebuilt bundles); the map/location fields degrade to a clear placeholder that points at the new setting; the PHP setting is capability-gated, escaped, and defensively sanitised; and assumption A7 is correctly and substantively closed in the AVL. Both prescribed lessons were applied and effective, and the sole open coordination note (skt-2-1 → skt-2-2 `data-cms` key contract) is dispositioned Resolved-in-phase and its token flipped to `(closed: phase-2-review)` in session-006.md.

The only finding is one Low (a stale `.env.example` entry for the now-dead `VITE_GOOGLE_MAPS_KEY`); the underlying key is git-ignored, so there is no committed-secret exposure. None of the findings block the phase. The three Section 3 template recommendations and the Section 2 lesson sharpening are process improvements for downstream phases, not gates on this one.

- **APPROVE**: Changes are sound; the Low finding and the template/lesson recommendations can be addressed as routine follow-ups.
