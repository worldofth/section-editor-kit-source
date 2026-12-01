# Session 21 — skt-5-2: Sage Hero block (convention exemplar)

**Task:** skt-5-2 — Sage Hero block — establishes the commented-template convention  
**Status:** passed  
**Type:** deviation  
**Timestamp:** 2026-09-02T20:00:00Z

## Summary

The Hero block was authored as the first concrete exemplar of the commented-template convention formalized in skt-4-4. The three-part header comment (config link / field+shape list / inline threading) is accurate against the vocabulary, the live browser render matches `Hero.astro`'s design exactly, and all fields thread correctly through the Blade template. Two deviations discovered and self-contained in scope: (1) the task prompt assumed skt-5-1 had wired theme-wide design tokens and Bitter/Manrope webfont loading, but neither existed in the scaffold; this infrastructure was fixed as bounded prerequisite work rather than deferred; (2) the eyebrowIcon field's demo value `compass` is not in the curated manifest, and the generator chose option (c) — minimal/conditional threading via the theme's `icon()` helper, which gracefully degrades to empty render for unmapped names. Both deviations are sound, verifiably self-contained, and correctly recorded.

## Deviations from Plan

**Deviation 1: Theme-wide design tokens + webfont loading (infrastructure not named in deliverables)**

*What the plan called for:* The task prompt stated "The tokens/fonts resolve through the theme's CSS + font loading that skt-5-1 set up" (prompt line 4). The deliverables list named two files: `hero.yaml` and `hero.blade.php`.

*What actually happened:* While porting `Hero.astro`'s `var(--sek-*)` classes and Tailwind utilities, the generator discovered that the fieldwork theme has zero `--sek-*` custom properties and loads no webfont anywhere. Confirmed by grepping the entire theme tree against skt-5-1's handoff (which made no mention of tokens or fonts). The theme's design layer was missing entirely. The generator fixed this in scope by:
- Creating `resources/css/tokens.css` (byte-identical mirror of `src/styles/tokens.generated.css`, documented resync instructions in header comment)
- Extending `resources/css/app.css` with a `@theme` block mapping `--color-surface`/`--color-on-surface` etc. onto `--sek-color-*` tokens (mirrors `playground/playground.css` exactly)
- Adding a `<link rel="preconnect">` + `<style>@import url(...)</style>` in `app.blade.php` loading Bitter and Manrope (same Google Fonts URL every `playground/src/pages/starterkit/sections/*.astro` loads)

*Why:* Bounded, mechanical, non-architectural infrastructure. The prompt's own framing confirms this layer is prerequisite: "The tokens/fonts resolve through the theme's CSS." That layer is now shared, theme-wide state. Every `var(--sek-*)`/`bg-surface`/`text-surface` class in `hero.blade.php` now resolves correctly in the compiled CSS. Confirmed live: the evaluator activated the fieldwork theme, created a page, populated Hero fields via the real form controls, and verified the design rendered correctly with correct responsive `padding-block` and Manrope body font. Without this infrastructure, none of skt-5-3…skt-5-6 could render. Per `discovery-first-scope-expansion-vs-phase-boundary-deferral` lesson (weight 3), this was fixed in scope as a blocking prerequisite rather than deferred or worked around with hardcoded hex values.

**Deviation 2: eyebrowIcon reconciliation via option (c)**

*What the plan called for:* The prompt named three options for the eyebrowIcon demo value `compass` (not in the curated 12-icon manifest): (a) add it to manifest/sprite (scope creep), (b) remap it to a curated symbol (misrepresents the vocabulary), or (c) thread it minimally and let it degrade.

*What actually happened:* The generator chose option (c) — threaded minimally via the theme's `icon()` helper, which returns `''` for a symbol name not in `resources/icons/manifest.json`'s curated set. Verified live: selecting a curated icon (`map-pin`) renders a real `<svg><use></use></svg>` against the theme's sprite; the demo value `compass` renders nothing (no visible glyph, no broken `<use>` tag), matching the design note that `Hero.astro` does not literally draw this glyph either.

*Why:* Sound decision within task latitude. The vocabulary's demo value `compass` is not curated, and the pinned `Hero.astro` does not draw it either. An empty render for the demo state is correct, not a gap.

No other deviations. Both named deliverables (`hero.blade.php`, `hero.yaml`) were authored exactly as scoped.

### Coordination Notes

COORDINATION-NOTE (open): [skt-5-2] `src/hooks/useSvgSprite.tsx` — icon-picker sprite fetch broken plugin-wide: `useSvgSprite` resolves `svgPath` relative to current page URL, so from admin edit screens it resolves to `.../wp-admin/icons/feature-icons.svg` and 404s; this is pre-existing, systemic, and affects every icon-type field in the codebase (deferred: not within skt-5-2's edit scope — the plugin's useSvgSprite is read-only)

COORDINATION-NOTE (open): [skt-5-2] `src/hooks/useSvgSprite.tsx` / icon-field picker UI — icon-picker option list barely overlaps theme's render manifest: picker UI lists `home, search, settings, user, mail, bell, star, heart, check, arrow-right` (copied from kitchen-sink precedent) but only `check`/`arrow-right` are curated in fieldwork's `resources/icons/manifest.json`; in kitchen-sink this mismatch is harmless (icon field never renders through `icon()` helper), but in `hero.blade.php` and future blocks, if a picker-UI name that isn't curated is selected, `icon()` silently renders nothing — degrading gracefully but potentially surprising for editors. Same decision precedent as eyebrowIcon reconciliation: graceful degradation for uncurated names (deferred: picker option-list reconciliation is out-of-scope — would require a TS change or a cross-source picker-manifest sync task)

## Assumption Validation Log Audit

Read `spec.md` lines 97–109 confirming the Assumption Validation Log exists with rows A1–A9.

**A3: The two themes stay in parity via parallel hand-authoring, differing only in render idiom**

*Evidence this phase provides:* `hero.blade.php` is authored as a near-verbatim port of `Hero.astro`, with all structural logic, variable threading, and `var(--sek-*)` classes preserved; design parity confirmed by the evaluator's direct code comparison (hero.blade.php against playground/src/components/sections/starterkit/Hero.astro). Blade syntax replaces Astro syntax; all semantic content is identical.

*Disposition:* **Stays Pending.** This phase provides the first concrete Blade exemplar and proves that the Blade port structure-matches the source design exactly. However, A3's full validation requires all twelve sections authored and verified in parity — one block's success is not sufficient to certify the "parallel hand-authoring" discipline holds across all twelve. Advance A3 to partial evidence; stays Pending until Phase 5 completion.

**A6: Terse header comments stay accurate without an automated check**

*Evidence this phase provides:* `hero.blade.php`'s three-part header comment is accurate against the vocabulary: config link (✓), field-handle/type/shape/threading table (✓ all eight fields correct, shapes match vocabulary verbatim), and the comment is tersely formatted with no prose or editorial narration, matching the convention's positive example exactly. The evaluator's Phase 3 qualitative review walked every stored shape against the vocabulary (eyebrowIcon scalar string ✓, eyebrow/headline text ✓, intro HTML ✓, backdropImage attachment id ✓, primaryCta object {label,type,url,page,pageTitle,anchor,target} ✓, sectionPadding array ✓, sectionId scalar string ✓). No inaccuracy found. The comment is the canonical exemplar for skt-5-3…skt-5-6.

*Disposition:* **Partial evidence, stays Pending.** This phase provides the first lived test of A6 (Hero is the first template to consume the convention). The terse three-part comment is accurate for this one block, and it establishes a clean pattern for downstream blocks to mirror. However, A6's full validation requires live testing across all twelve sections in real use — one block is not the full twelve-section test. Advance A6 to grounded partial evidence; stays Pending until Phase 5/6 completion when all twelve templates have been authored and browser-verified.

A1, A2, A4, A5, A8 are out of scope for this phase and remain unchanged.

## Lessons Applied

**No prescribed lessons for skt-5-2.** Confirmed against `tasks/index.yaml` (skt-5-2 entry: `lessons: []`).

**Handoff-runtime-read** (weight 5, universal, not formally prescribed but honored per its own discipline) was load-bearing. The generator read skt-5-1's `generator-result-1.md` at runtime to:
- Confirm the theme's exact path (`site/web/app/themes/fieldwork/`)
- Verify the helper call shapes (`icon()`, `sek_image()`, `sek_text()`)
- Confirm `.sek.yml`/`blocks/` discovery layout
- Surface that the icon-name reconciliation gap was still open (from skt-4-2)
- Verify that `main.yaml` was already pre-declared by skt-5-1

Without this runtime read, the generator would have lost time re-discovering the theme structure and helpers.

**Discovery-first-scope-expansion-vs-phase-boundary-deferral** (weight 3, universal) was applied for Deviation #1. The missing token/font infrastructure was fixed in scope (bounded, mechanical, non-architectural, with directly-provable working precedent in `playground.css`) rather than deferred to a successor task or silently worked around with hardcoded values. The decision honors the lesson's discipline: when a scope expansion is bounded, mechanical, and prerequisite to the task's own deliverables, fix it in scope.

**Spec-assumption-verification** (weight 3, universal, not formally prescribed) applied retroactively to Deviation #1. The task prompt's assertion that tokens/fonts were already wired by skt-5-1 was verified against the actual skt-5-1 handoff and the live theme tree rather than trusted at face value. The verification surfaced the missing layer.

## Disposition Shifts

No reinforced or challenged patterns. This phase establishes the first lived pattern: accurate, terse header comments are achievable in practice and provide a clean exemplar for downstream blocks to mirror. No existing patterns were tested or pushed back against.

## Files Changed

Per git status and evaluator handoff:
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/views/blocks/hero.yaml` — new
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/views/blocks/hero.blade.php` — new
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/css/tokens.css` — new
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/css/app.css` — modified
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/views/layouts/app.blade.php` — modified

## Validation Summary

Per the evaluator's Phase 1–3 validation path (`lint-config`, `browser`):

**lint-config:** `npm run lint:config site/web/app/themes/fieldwork/resources/views/blocks` → ✓ hero.yaml, 1/1 passed (note: the hardcoded `npm run lint:config` command in package.json scans only `site/web/app/themes/sage/` by design, a pre-existing coverage gap; fallback manual invocation against fieldwork tree passes).

**browser:** Activated fieldwork theme, created a test page, populated Hero fields with vocabulary demo content via the real editor controls, and verified:
- Editor live preview iframe: section renders with correct responsive `padding-block` (48px/48px mobile, 112px/112px desktop), eyebrow text (no icon glyph for uncurated `compass` — correct), headline, intro, CTA href/label all correct.
- Published front end: HTTP 200, all four populated fields render in correct split text-left/image-right layout matching `Hero.astro`'s structure, no PHP errors, Google Fonts stylesheet present in `<head>`.
- Both paths confirmed `{!! $sekAttr !!}` threaded correctly: preview context emits `data-section-id`, front-end context emits `''`.
- Cleanup: test page deleted, theme reverted to sage, git status clean except for generator's five files.

## Next Task

Per `next_task` logic: all Phase 5 tasks up to skt-5-2 now have `status: passed` (skt-5-1 → passed, skt-5-2 → passed). Next eligible task is skt-5-3 (feature-highlights, showreel, testimonial sections), which depends on skt-5-2 (now satisfied).
