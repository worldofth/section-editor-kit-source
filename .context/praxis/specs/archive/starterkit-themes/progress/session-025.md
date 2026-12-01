# Progress Session 25 — skt-5-6 (documentation)

Task: skt-5-6  
Phase: 5 (Sage/Blade starter kit)  
Status: passed  
Timestamp: 2026-09-02T23:30:00Z  
Iterations: 2 (generator → evaluator → iterate → generator → evaluator → pass)

## Summary

Completed the final section pair of Phase 5 (Sage/Blade theme) after one iterate cycle. Blocks 11–12 close two critical assumptions (A4, A8) empirically:

- **A4** (static map without Google Maps JS) — CONFIRMED and held as designed
- **A8** (block 12 field set without `global-section`) — CONFIRMED with accepted redesign (ConfigLoader cross-theme limitation addressed)

All twelve Sage sections now authored and browser-verified. Phase 5 section tasks complete; Phase 5 review pending.

## Assumption Validation Log Updates

### A4: Static map render from stored coordinates satisfies the showcase (no JS Maps key at render)

**Status: Confirmed**  
**Validated When:** Phase 5 (skt-5-6), iteration 1  
**Validation Method:** Browser-verified find-us section rendering; grep for `maps.googleapis.com`, `google.maps`, `<script` in find-us.blade.php and sek_static_map helper; enumeration of all `<script src>` tags on published page; document-wide search for googleapis/AIza patterns

**Outcome:**  
`find-us.blade.php` uses skt-5-1's `sek_static_map()` helper (`app/helpers.php:99-120`), which renders a deterministic inline HTML string (icon + address text + lat/lng text inside a bordered `<div>`) with zero `<script>` tag, zero `maps.googleapis.com` reference, and zero `get_option()`/API-key lookup anywhere in the helper or template. The helper degrades to `''` when `lat`/`lng` is missing, allowing graceful empty-state render with `[ map pin ]` placeholder. Live browser evidence: zero Maps SDK references in enumerated `<script src>` tags, zero `maps.googleapis.com` or `AIza...`-pattern API key strings anywhere in rendered HTML (only `fonts.googleapis.com` for Google Fonts, unrelated). No network call required at render time.

**Recommendation for Phase 6:**  
The static-map approach is proven network-free and design-compliant. Phase 6 (classic PHP theme) should reuse the same `sek_static_map()` helper in its own find-us template — identical function signature and return value, no theme-specific adaptation needed.

---

### A8: Block 12 holds with `global-section` removed (sections + shortcode + link)

**Status: Confirmed with refinement**  
**Validated When:** Phase 5 (skt-5-6), iterations 1–2  
**Validation Method:** Browser-tested callout section rendering; live editor testing of embeddedCta field reachability; verification of vocabulary doc update; inspection of ConfigLoader scoping behavior

**Outcome:**  

The three-field set (`embeddedCta` + `newsletterForm` + `primaryLink`) carries a believable, structurally correct closing-CTA showcase. However, the first evaluator iteration surfaced a blocking defect: `embeddedCta` (a `sections` field restricted to `cta-1`) was unreachable in the live free editor when fieldwork theme was active. 

**Root cause:** The plugin's `ConfigLoader` (lines 13, 359–398, 181–277) scopes section discovery to the currently active theme only via `get_template_directory()`. The sage-theme-resident `cta-1.yaml`/`cta-1.blade.php` are invisible while `fieldwork` is active, with no cross-theme aggregation or parent/child-theme relationship between fieldwork and sage. The `sections` field's restricted handle was resolved server-side to `[]` before reaching the React app, causing `AddComponentButton.tsx`'s `availableSections.length === 0` guard to return `null` — the add-control never rendered.

**Fix applied (iteration 2, option b):**  
Authored a fieldwork-native CTA-shaped section (`cta.yaml` and `cta.blade.php`) under `site/web/app/themes/fieldwork/resources/views/blocks/` with handle `cta` and exactly the two fields `callout.blade.php` reads (`heading`, `description`). Changed `callout.yaml`'s `embeddedCta.sections` restriction from `[cta-1]` to `[cta]`. Updated `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` block 12 prose to document the fieldwork-local `cta` design instead of sage's `cta-1`, with explicit "corrected in skt-5-6 iteration 2" marker explaining why (ConfigLoader theme-scoping mechanism) and a forward-looking warning for Phase 6 (classic PHP theme): any theme reworking block 12 must author its own local CTA-shaped embed target, not reach into another theme's section directory.

**Live verification (iteration 2):**  
Created a callout section in the live free editor, confirmed the "Add Call to Action" button appeared and was populatable through the real form controls (no `wp eval` workarounds). Published the page; front-end rendered the embedded `cta` copy (heading "Start a project with us." + description + primary-link pill button) correctly. Checked `debug.log` — no PHP errors attributable to the new templates.

**Design assessment:**  
The three-field set remains valid and holds the design intent. The reachability defect was not a field-type problem but a plumbing/scoping issue, which the fieldwork-local `cta` authoring resolves completely.

**Recommendation for Phase 6:**  
Block 12's reachable three-field set is proven viable. Phase 6 (classic-PHP theme) should: (1) author its own `cta` section (or other name preferred by the classic-PHP author) under the classic theme's blocks directory, (2) restrict `embeddedCta` to that locally-authored handle, (3) document the decision with the same forward-looking warning. Do NOT attempt to reference sage's `cta-1` or any section from another theme tree — ConfigLoader does not cross theme boundaries.

---

### A3: Parity via parallel hand-authoring

**Status: Pending, Partially Confirmed (Sage side only)**  
**Validated When:** Phase 5 (skt-5-1…5-6), empirical test  
**Validation Method:** Parallel Blade-template authoring with terse three-part header comments; configuration parity checks; browser render verification of all twelve sections

**Finding:**  
All twelve Sage section templates have been authored in parallel with identical field definitions, identical data-shape documentation in their headers, and identical Tailwind markup/CSS class selections. No generated-code drift machinery; hand-authored parity is holding. The terse header-comment convention (established skt-5-2, documented skt-4-4) is proving accurate across the twelve-section arc — no template has drifted from its documented field list or data-shape threading.

**Scope limitation:**  
Parity testing is current limited to the Sage theme (Phase 5). Full closure (both engines) requires Phase 6, when the classic-PHP theme is authored and browser-verified in parallel. Recommend **advancing status to "Partially Confirmed"** for the Sage side; final closure ("Confirmed") deferred to Phase 6 phase review.

---

### A6: Terse header comments stay accurate without an automated check

**Status: Pending, Partially Confirmed (Sage side only)**  
**Validated When:** Phase 5 (skt-5-1…5-6), empirical test via twelve authored templates  
**Validation Method:** Manual review of all twelve Sage templates' three-part header comments; browser render verification; sweep-table handoff tracing

**Finding:**  
The header-comment convention (config link → field/data-shape table → threading notes) established in skt-4-4 and first exemplified in skt-5-2 (hero.blade.php) is holding across the twelve-section Sage arc. Every template's documented field list matches its YAML config; every data-shape threading note (values-nesting, field-type idioms, access patterns) matches the field renderer's own expectations (verified via sweep tables in skt-5-3, skt-5-4, skt-5-5, skt-5-6 generator handoffs). One cosmetic drift caught in iteration 2 (`callout.yaml` line 6's top-level description still said "cta-1" when the field-level description below it was corrected to "cta") — flagged for Phase 5 review as a non-blocking cleanup fix.

**Scope limitation:**  
Terse-comment accuracy is current tested only for the Sage theme. Full closure requires Phase 6, when the classic-PHP theme is authored and comments are verified for identical field definitions and data-shape accuracy. Recommend **advancing status to "Partially Confirmed"** for the Sage side; final closure ("Confirmed") deferred to Phase 6 phase review.

---

## Key Learnings

### Lessons Applied

1. **sweep-table-in-handoff** (weight 3) — prescribed on this task. Handoff includes a comprehensive sweep table tracing every field access pattern (sections, shortcode, address, map, link, email) to its source (SectionsField.tsx, sek_compose_shortcode_value, kitchen-sink precedents, sek_static_map signature), not inferred from vocabulary alone. The table was verified live and expanded in iteration 2 to document the ConfigLoader-scoping discovery path.

2. **handoff-runtime-read** (weight 5) — honored without formal prescription. Generator read skt-5-2, skt-5-5 (iteration 2), and skt-5-1 handoffs at runtime before authoring, surfacing the `max-w` arbitrary-value conversion precedent, the wysiwyg-in-`<div>` rule, and exact helper signatures (`sek_static_map`, `sek_text`). This prevented re-deriving patterns from scratch.

3. **test-failures-never-out-of-scope** (weight 5, project-level) — `callout.yaml` YAML syntax error surfaced by `lint-config.js` (folded multi-line description with bad indentation) was fixed immediately in generator pass 1, not deferred.

---

## Notable Outcomes & Carry-forwards

### Closed Outcomes

1. **Blocks 11–12 authored and verified.** All twelve Sage section templates complete. Phase 5 section tasks 1–6 all passed.

2. **A4 (static map) closed and held.** Network-free, no API key required at render time. Helper signature and precedent ready for Phase 6 reuse.

3. **A8 (block 12 three-field set) closed with accepted remediation.** The field set holds; the ConfigLoader cross-theme limitation exposed in iteration 1 was addressed by authoring a fieldwork-local `cta` embed target. This is the canonical pattern Phase 6 must follow.

4. **Vocabulary doc updated with forward-looking warning.** Block 12's text now documents the fieldwork-local `cta` design and explicitly warns Phase 6 against cross-theme reach.

---

### Non-blocking Carry-forwards for Phase 5 Review

1. **`hero.blade.php`'s `max-w-6xl` class does not compile.** Pre-existing defect from skt-5-2 (out of skt-5-6's boundary). Compiled front-end bundle (`app-*.css`) contains `max-w-[72rem]` and `max-w-[64rem]` (skt-5-2's other sections, skt-5-6's find-us/callout), but `max-w-6xl` is absent — it compiles only into the separate `editor-*.css` bundle, not the public front-end asset. One-line fix: `max-w-6xl` → `max-w-[72rem]`. Matches established precedent.

2. **`callout.yaml` line 6 top-level description is stale.** Still says "an embedded cta-1 heading/body" (the field-level `embeddedCta.description` on line 12 was corrected to "an embedded cta heading/body" in iteration 2). Non-blocking cosmetic drift; one-word fix aligns the two descriptions.

3. **`lint:config` npm script does not scan fieldwork tree.** Pre-existing cross-task coverage gap (documented by every Phase-5 evaluator since skt-5-1). Workaround: run `node scripts/lint-config.js site/web/app/themes/fieldwork/resources/views/blocks` directly.

---

### Learning for Phase 6

**ConfigLoader theme-scoping is load-bearing.** Any cross-theme section embedding (e.g., callout's `embeddedCta`) requires the embed target to exist in the **same** theme's discoverable section-config set. Phase 6 must author its own theme-local embed targets for any section using `sections` fields with restrictions, not attempt to cross-reference sage or fieldwork sections. Document this clearly in the classic-PHP callout's own header comment and vocabulary entry.

---

## Files Modified

- `site/web/app/themes/fieldwork/resources/views/blocks/find-us.yaml` (new, skt-5-6 iteration 1)
- `site/web/app/themes/fieldwork/resources/views/blocks/find-us.blade.php` (new, skt-5-6 iteration 1)
- `site/web/app/themes/fieldwork/resources/views/blocks/callout.yaml` (new, modified iteration 2)
- `site/web/app/themes/fieldwork/resources/views/blocks/callout.blade.php` (new, modified iteration 2)
- `site/web/app/themes/fieldwork/resources/views/blocks/cta.yaml` (new, skt-5-6 iteration 2)
- `site/web/app/themes/fieldwork/resources/views/blocks/cta.blade.php` (new, skt-5-6 iteration 2)
- `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` (updated, iteration 2)

---

## Status

**Task: PASSED**  
**Failure count: 0**  
**Next task: skt-5-review** (Phase 5 review — documentation step)
