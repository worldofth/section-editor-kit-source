# Task Creation Result — skt-5-6

## Task overview

skt-5-6 authors the final two sections — find-us and callout (vocabulary sections 11-12) — in the Fieldwork theme, completing the twelve-section showcase and closing two spec assumptions live. find-us renders the `map` field statically from stored coordinates with no Google Maps key (assumption A4); callout is the reworked block 12 that drops the premium `global-section` and holds `sections` + `shortcode` + `link` (assumption A8, which skt-4-1 formalized on paper and named Phase 5 as its empirical test). The browser render here is the crucible for both.

## Template catalogue patterns referenced

Generator adapts `generator/general.md`. Backbone: three-source read + threading rules + the sweep-table discipline, weighted toward the static-map A4 requirement and the block-12 A8 three-field composition (embedding the existing cta-1 section via `sections`, expanding a shortcode via `sek_text()`→`do_shortcode()`). Evaluator adapts `evaluator/prompt.md` with two bespoke assumption-closure dimensions (an A4 no-Maps-SDK grep/network check and an A8 believable-render check) plus the stored-shape-parity and convention dimensions. Documentation uses `documentation/deviation.md` and treats the AVL closure of A4 + A8 as its headline.

## Validations rationale

`[lint-config, browser]` — index-corrected from `[browser]`, matching the plan. `lint-config` gates the two section YAMLs; `browser` gates the live render, with the A4 static-map/no-key check and the A8 block-12 believability check as load-bearing. No TypeScript checks. The A4 check is partly mechanical (grep the render path + inspect network for `maps.googleapis.com`), which the evaluator runs inside the browser phase.

## Prompt design choices

Optimised for honest assumption closure. For A4, the prompt forbids any JS-Maps fallback and routes the render through skt-5-1's static-map helper, with an in-scope override to fix the helper rather than reach for the SDK. For A8, the prompt states plainly that a redesign is an accepted, pre-flagged outcome if the three-field set cannot carry the design — removing the pressure to force a broken render — and requires the generator to state the A8 outcome (held vs. redesigned) explicitly so the documentation step can close the row from real evidence. The `embeddedCta` sections/`values`-nesting is routed to `SectionsField.tsx` for verification. No static context staged — runtime reads of vocabulary, the two `.astro` designs, and the predecessor handoffs (skt-5-5 for the running convention, skt-5-1 for the static-map helper).

## Post-review revisions (Phase 5 prompt review)

Added a "Section registration & demo values" note (find-us and callout pre-declared in skt-5-1's allowlist; no baked ids; vocabulary JSON recorded for test-time entry — with the caveat that the find-us static map genuinely renders from the demo `{lat,lng,address}` entered at test time, so the A4 mechanism is exercised) and dropped the stray "`icon()` for icon fields" threading line — neither section has an icon field.

## Concerns and risks

The two assumption closures are the risk surface. A4 depends on skt-5-1 having built a working static-map helper; if it didn't, this task absorbs the fix in scope (pre-approved deviation) rather than deferring — acceptable but it widens the task. A8 is genuinely open (low-confidence assumption): block 12 may not hold with three fields, and the accepted outcome is a redesign, which the prompt and documentation step both accommodate honestly. `embeddedCta` embeds the existing theme's cta-1 as a reference target — the prompt is explicit that cta-1 is read, never edited. Real-media absence bounds the render to structure; the static map renders from real stored coordinates (which are demo values, not a live Places lookup), so A4's mechanism is genuinely exercised even though the surrounding media is synthetic.
