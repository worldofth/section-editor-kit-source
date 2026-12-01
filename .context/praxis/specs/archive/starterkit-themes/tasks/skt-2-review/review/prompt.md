# Review — skt-2-review: Phase 2 (Runtime Google Maps key)

You are conducting the single-phase code review for Phase 2 of the `starterkit-themes` spec. Follow `.context/praxis/templates/review/phase-review.md` as your methodology and output-format contract — read it in full and produce the report exactly to its structure. This prompt supplies the placeholder substitutions and the Phase-2-specific focus areas; it does NOT restate the base template's methodology or output format (doing so would compete with the template the reviewer already follows).

## Placeholder substitutions

- `{{spec_name}}` = `starterkit-themes`
- `{{phase_number}}` = `2`
- `{{phase_title}}` = `Runtime Google Maps key`
- `{{spec_path}}` = `.context/praxis/specs/starterkit-themes`
- Save the report to `.context/praxis/specs/starterkit-themes/reviews/phase-2-review.md` (or `phase-2-re-review.md` if a prior Phase 2 review exists).

## The spine is non-negotiable

Produce the three-section spine verbatim per the base template: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, plus the pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the sub-headers inside Sections 2 and 3. The Phase-2 focus areas below are NOT spine peers — each folds into Section 1 as a finding (or subsection) if it produces a code-level finding, or routes to Section 2/3 if lesson- or template-flavoured. Phase 2 needs no phase-specific appendix.

## Tasks in scope

skt-2-1 (add the editable Google Maps API key + Map ID setting and emit it into the `data-cms` runtime payload — PHP), skt-2-2 (read the key/map-id from runtime `CmsData` instead of the build-time `import.meta.env` constant — React/TS). Load their task-creation-result handoffs, generator/evaluator/documentation handoffs, progress sessions, manifests, and process reflections per the base template's Context Loading Procedure, and run the open-coordination-note sweep (skt-2-1 was asked to carry a `COORDINATION-NOTE (open)` to skt-2-2 — confirm it was closed).

## Phase-2-specific focus areas (fold into the spine)

Validate these against the diff and the live tree; each becomes a Section 1 finding at the appropriate severity if it fails, or a "What's Good" note if it holds:

1. **No key is shipped in the free build.** The spec's hard requirement is that no Google Maps key is compiled into the free bundle. Confirm `rg -n 'VITE_GOOGLE_MAPS' src/` returns zero matches (all three build-time reads removed), and that the key now originates only from the runtime `data-cms` payload fed by the editable option. A surviving `import.meta.env.VITE_GOOGLE_MAPS*` read is a High finding (the key path regressed to build-time).

2. **The key/map-id are read from the runtime global fed by the editable setting.** Confirm the end-to-end channel: the `sek_google_maps` option (or whatever shape skt-2-1 chose — read its handoff) → both `$cmsData` emitters (`MetaBox.php` AND `AdminPages.php`, both must carry `googleMapsKey`/`googleMapsMapId`) → `data-cms` → `CmsData` → `WordPressProvider` `contextValue` (populated AND in the memo dependency array) → `useCms()` in `GoogleMapsProvider` (key) and `MapField`/`LocationField` `*Inner` (map-id). A break anywhere in this chain (e.g. only one emitter carries the key; the memo dep array omits the new fields, yielding a stale value) is a finding at the severity its user impact warrants. This is the highest-value correctness check in the phase.

3. **Map/location degrade to a clear placeholder when unset.** Confirm `GoogleMapsProvider` still renders the "add your key" placeholder branch on an empty `googleMapsKey`, that the placeholder string (`src/strings/fields.ts`) points at the setting rather than `.env`/`VITE_*`, and that the map-id falls back to `'DEMO_MAP_ID'` on empty. The evaluator should have browser-verified both the runtime-key pickup and the unset placeholder — verify that evidence in the skt-2-2 evaluator handoff (both states, with screenshots).

4. **The bundle-rebuild discipline was actually applied (`bundle-rebuild-precondition-for-typescript-regressions`, weight 5).** skt-2-2's browser evidence is only valid if the bundle was rebuilt after the `.tsx` edits. Confirm the skt-2-2 evaluator handoff records a `dist/assets/main-*.js` before/after hash transition around `build:free`/`build:premium`, taken before the browser check. A browser "pass" with no recorded rebuild (or an unchanged hash) is a High finding — the check may have run against a stale bundle.

5. **Setting security + sanitisation (skt-2-1).** Confirm the option is registered with a `sanitize_callback` that runs values through `sanitize_text_field` and always returns the full value shape (a partial save must not corrupt the option); the settings page uses `manage_options` and the standard `settings_fields`/`options.php` envelope (no hand-rolled nonce); all option values are escaped on output. A missing/weak sanitize or an unescaped echo is a finding.

6. **A7 closure evidence.** Phase 2's purpose is to resolve assumption A7 ("The Maps key can be moved to a runtime global fed by an editable setting"). Confirm the documentation steps recorded the right disposition: skt-2-1 partially advanced A7 (setting + emit), skt-2-2 completed it (runtime read + browser-verified placeholder). Flag over-claiming (A7 marked `Confirmed` on skt-2-1's evidence alone) or under-recording (A7 left `Pending` despite browser evidence) as a Low/Medium finding.

## Lesson alignment

For skt-2-2 (prescribed `bundle-rebuild-precondition-for-typescript-regressions` and `mock-referential-stability`), run the three-step lesson-alignment verification (prescribed vs self-reported vs code evidence) per the base template: the rebuild hash-transition is the evidence for the first; module-level constant hook-return mocks in the `MapField`/`LocationField` suites are the evidence for the second. skt-2-1 has no prescribed lessons.

## Recommendation

Close with `APPROVE | REQUEST_CHANGES | BLOCK` per the base template's decision criteria.
