## Session 29 - 2026-09-03T14:00:00Z DOCUMENTATION SESSION

### Task: skt-6-2 - Classic PHP templates for sections 1-3
**Status**: passed  
**Type**: documentation (post-task, after iteration-2 evaluator pass)

### Executive Summary

Task skt-6-2 passed on iteration 2 after the iteration-1 evaluator flagged a build-optional-theme CSS-staleness issue. The generator correctly authored the three classic PHP section templates (hero, feature-highlights, showreel) in iteration 1, applying the `cross-source-schema-parity` lesson exhaustively via line-by-line Sage-twin cross-check and field-access verification against React field-component source-of-truth. The iteration-1 evaluator discovered that `public/css/app.css` predated the three new templates by 20 minutes — 45 of 69 Tailwind class tokens were absent from the compiled stylesheet, leaving the live front-end render unstyled. The iteration-2 generator ran `npm run build:css` to rebuild the committed CSS; the iteration-2 evaluator confirmed full visual parity with the Sage twin and closure of all regression vectors. This documentation step records the grounded evidence for partial assumption-validation rows (A3, A6) and confirms no coordination notes require carry-forward.

### What was done

**Iteration summary:**
- **Iteration 1 (skt-6-2, initial):** Generator authored three `.yaml`/`.php` block pairs under `site/web/app/themes/fieldwork-classic/blocks/`, each mirroring a Sage twin from Phase 5 (`skt-5-2`, `skt-5-3`). Parity applied via exhaustive field-access cross-check (generator reads `hero.blade.php:24`, `skt-5-2`'s `$eyebrowIcon = icon($data['eyebrowIcon'] ?? '');` line), stored-shape verification against React field components (`RepeaterField.tsx`, `GalleryField.tsx`), and escaping-decision parity (matching Blade's exact `{{ }}`/`esc_url()` composition per field). Evaluator iter-1 passed `lint-config` and structural/content parity checks but flagged: `public/css/app.css` (`mtime` 2026-09-03 11:54, skt-6-1's build) predates the new templates (`mtime` 12:14–12:15), so 45 of 69 referenced Tailwind classes were absent from the compiled stylesheet. Live front-end render failed: unstyled (no backgrounds, wrong font size, no grid layout).
- **Iteration 2 (skt-6-2, CSS rebuild):** Generator ran `npm run build:css` inside `site/web/app/themes/fieldwork-classic/` (exit 0), verified via independent class-token extraction (69 unique tokens, matching evaluator's count exactly) and CSS-selector-escaped regex match against the rebuilt stylesheet (0 of 69 missing). Live re-verification confirmed computed style `fontSize: "45px"` on hero h1 (was 16px), correct section background colors, and byte-identical visual parity with the Sage twin via full-page screenshot A/B. Evaluator iter-2 confirmed: `public/css/app.css` now includes all 45 previously-missing classes, served CSS is byte-identical to working-tree file, and visual design parity is fully restored.

**No edits to source, tests, or git commands** — documentation step only. Generator and evaluator handoffs establish the facts.

### Deviations from Plan

**No deviations.** All three section templates were authored exactly as scoped in the task spec: three `blocks/<handle>.yaml` + `blocks/<handle>.php` pairs, no edits to `.sek.yml` or `config/post-types/main.yaml`, no plugin edits, no Sage theme edits. The live crucible (iteration-1 evaluator's exercise of the classic per-section fragment/preview path — the first real exercise of the plugin's `includeClassicTemplate()` closure) surfaced no latent plugin bug requiring an in-scope fix. The iteration-2 evaluator-mandated CSS rebuild is not a scope deviation — it is the exact remediation the evaluator's suggestion block prescribed ("Run `npm run build:css` ..., verify the regenerated `public/css/app.css` now contains the 45 previously-missing classes ..., re-run the browser check ..., and commit the updated `public/css/app.css` alongside the block templates"). All four steps were carried out in iteration 2.

### Assumption Validation Log Audit

The `Assumption Validation Log` is present in `spec.md` (confirmed via `rg -n 'Assumption Validation Log' spec.md` returning line 97). The following rows are reviewed for closure/update:

**A3 — The two themes stay in parity via parallel hand-authoring, differing only in render idiom**  
*Current Status: Pending*

This task provides **partial evidence, first exercise of the classic-PHP side.** Three of twelve classic section templates are now authored and verified:
- `blocks/hero.php`, `blocks/feature-highlights.php`, `blocks/showreel.php` — each cross-checked line-by-line against their Sage twins (`hero.blade.php`, `feature-highlights.blade.php`, `showreel.blade.php`), verified against source-of-truth React field components, and evaluated by live render (both PHP and Blade code paths render byte-identical `data-sek-sections` bodies after normalizing sprite paths).
- Full visual parity confirmed via iteration-2 evaluator's computed-style checks and Sage-twin A/B screenshot (identical `fontSize: "45px"` on h1, identical background colors, identical grid column layout, identical spacing).
- Icon reconciliation (curated 12-icon manifest byte-identical to Sage twin; `code` icon renders, `compass`/`layout`/`life-buoy` correctly render nothing).
- oembed resolution approach mirrored exactly: `wp_oembed_get()` with guarded fallback to plain link.
- Both themes' stored-shape access verified as matching the React source-of-truth (`RepeaterField.tsx`'s `toExternalEntries()` / `GalleryField.tsx`'s `toExternalImages()` — rows land flat, no nesting).

**Validation Method:** Phase 6 (skt-6-2 iteration-2 evaluator); live render (curl + agent-browser) with identical `_sek_data` under both themes; byte-identical HTML bodies (except sprite cache-buster version); computed styles and full-page screenshots; structural/content parity verified independently.

**Outcome (partial):** Three classic section templates authored and verified to mirror their Sage twins exactly in field access, data-shape handling, and visual render. Parity is a two-theme property; nine classic templates remain to be authored (skt-6-3 through skt-6-5, three sections per task). **Status remains Pending** — full closure requires all twelve classic templates authored, reviewed, and compared to their Sage twins; this task closes **one-quarter of the evidence** (3/12 templates) with zero parity violations found. Will advance to **Confirmed** at the skt-6-review phase-review gate when all twelve classic templates are evaluated.

**A6 — Terse header comments stay accurate without an automated check**  
*Current Status: Pending*

This task provides **partial evidence, first exercise of the classic-PHP dual-engine convention.** Three classic block templates now carry the terse three-part header comment convention:
- Each template carries (1) config link, (2) field/data-shape table, (3) HTML threading comment.
- The shape and content are byte-identical to the Sage twins' comments (only file-name references changed: `blocks/hero.php` instead of `hero.blade.php`).
- All three comments remain accurate: no schema drifts, no field-count mismatches, no data-shape discrepancies (verified by independent re-read of `.yaml` configs and live render field access).
- The Sage side exercised the convention across twelve blocks + the embeddable `cta` in Phase 5 (`skt-5-2` through `skt-5-6`); one cosmetic drift (callout.yaml's `cta-1` vs `cta`) was caught by Phase-5 review, not by an automated check, and remediated before closure.

**Validation Method:** Phase 6 (skt-6-2, generator and evaluator); direct read of three block templates' header comments; cross-check against `.yaml` config declarations; live render field-access verification; iterationâ€"2 evaluator's spot-re-verification of `$sekAttr` presence and escaping-decision audit (unaffected by CSS-only delta).

**Outcome (partial):** Three classic section templates' header comments are accurate and follow the established convention from the Phase-5 Sage side. Nine templates remain (skt-6-3 through skt-6-5). **Status remains Pending** — full closure requires all twelve classic header comments verified and reviewed; this task covers **one-quarter** (3/12) with zero accuracy violations found. Will advance to **Confirmed** at the skt-6-review phase-review gate when all twelve classic comments are reviewed and compared to their Sage twins in a dual-engine context (the A6 assumption names "without an automated check" — the dual-engine crucible is the toughest test, ensuring the convention holds across both render engines).

**No other AVL rows are advanced by this task.** Rows A1, A2, A4, A5, A7, A8, A9 are either already confirmed or outside this task's scope.

### Disposition Shifts

**Reinforced patterns:**
- **Exhaustive cross-source parity via line-by-line Blade-read + source-of-truth verification** (`cross-source-schema-parity` lesson, weight 5): The generator's discipline of reading the actual Sage Blade file at runtime (not trusting prior handoff prose), independently verifying loop shapes against React field components, and matching escaping decisions per field (including where Blade's own composition looks redundant, like `esc_html(esc_url(...))`) prevented silent divergences during the PHP port. The iteration-1 evaluator's byte-identical A/B render of identical `_sek_data` under both themes proved the parity was not aspirational — the template field access was genuinely correct.
- **Build-optional-theme stylesheet staleness is a real risk, fixable and re-verifiable in scope** (lesson `test-failures-never-out-of-scope`, weight 5; applies by analogy): The iteration-2 generator caught and fixed the CSS staleness via the prescribed build step; the iteration-2 evaluator independently re-verified it via three non-overlapping signals (class-token extraction + regex, mtime comparison, served-CSS byte-identity check). No evaluator iteration would be blocked if the same pattern surfaced in skt-6-3/6-4/6-5.
- **Agent-browser is the right gate for live user-like previews and computed-style verification**, not Playwright: The iteration-1 and iteration-2 evaluators used agent-browser for the contentDocument inspection (`data-section-id` presence, `getComputedStyle()` checks) and full-page screenshot A/B; no Playwright regression spec was authored for this task. The preview-fragment crucible (the first real exercise of the plugin's classic fragment path) passed cleanly, surfacing no latent plugin bug.

**Challenged patterns:**
- None. No assumptions embedded in the plan were contradicted by this task's evidence.

**New patterns emerged:**
- **Manual `_sek_data` smoke tests require the full section-instance envelope** (`{id, handle, templatePath, values}` per instance, not just `{handle, values}`): Both the generator's iter-2 and the evaluator's iter-2 encountered this friction independently. The vocabulary doc documents field values, not the section-instance envelope; the plugin's `SectionRenderer::loadValuesRecord()` reads `templatePath` directly off the stored meta record with no config-side merge/lookup. The friction cost one debug cycle each; a shared testing note would prevent recurrence in skt-6-3/6-4/6-5. The generator's iter-2 reflection and evaluator's iter-2 reflection both flag this pattern for a shared-notes entry in skt-6-1's handoff or a new classic-theme-testing.md file.
- **Build-optional-theme CSS rebuild should be part of the section-authoring task checklist explicitly**, not inferred from architecture alone: The iteration-1 generator authored the templates correctly but never ran `npm run build:css` — the intent was presumably to rebuild after all sections landed, but the build step simply was not run. The iteration-2 evaluator caught it; a future prompt or task-index checklist item ("rebuild and commit the compiled CSS as part of each section-authoring task") would prevent the pattern repeating in skt-6-3/6-4/6-5.

### Lessons Applied

**`cross-source-schema-parity`** (weight 5, prescribed):
- Load-bearing application: Every field access in all three classic PHP templates was authored by first reading the corresponding Sage Blade twin at runtime (`hero.blade.php`, `feature-highlights.blade.php`, `showreel.blade.php`, fresh reads in this task, not trusting cached excerpts), then, for loop shapes (`features` repeater, `gallery`), independently re-verifying the stored shape against the source-of-truth React field components (`RepeaterField.tsx:toExternalEntries()`, `GalleryField.tsx:toExternalImages()`) rather than trusting predecessor handoff line numbers alone.
- Escaping-decision parity: Matching Blade's exact `{{ }}`/`esc_url()` composition per field, not "improving" it to a single `esc_url()` call (e.g., `showreel.php`'s `<?= esc_html(esc_url($reelUrl)) ?>` mirrors Blade's `{{ esc_url(...) }}` auto-escape composition exactly).
- `@forelse`→`if`/`foreach` dialect translation: Documented explicitly as a non-shape-changing accommodation (the `gallery` loop behavior is byte-identical; only the Blade directive has no direct classic-PHP one-liner equivalent).
- The parity table embedded in `generator-result-1.md` (lines 76–98) makes every field's Sage-line/source-verification/shape/access-pattern quadruple auditable at a glance. The iteration-1 evaluator re-grepped field access across the Blade/PHP pair per the lesson's instruction; the iteration-2 evaluator spot-re-verified `$sekAttr` and escaping-decision audit as unaffected by the CSS-only delta.

**`handoff-runtime-read`** (weight 5, applied by the generator, universal):
- Applied: Read `skt-6-1`'s `generator-result-1.md` (theme path, helper signatures, `.sek.yml` discovery mapping, `$data`/`$sekAttr`-only include contract) and both `skt-5-2`'s and `skt-5-3`'s `generator-result-*.md` (including iter-2's max-w conversion) at runtime rather than relying on task prompt summaries.
- Re-verified: Both `skt-5-2`'s and `skt-5-3`'s iter-2 handoffs were re-read fresh, including the `max-w-6xl`→`max-w-[72rem]` conversion that was necessary to mirror on the classic side (not a defect in the Sage twin, but a lesson that the Blade source's actual bytecode already employed the converted form, so the classic mirror had to match the *live* Blade output, not the commented intent).
- Read at runtime: `src/components/fields/RepeaterField.tsx`, `src/components/fields/GalleryField.tsx` field-access contracts directly for the loop shapes, confirming the flat-object-per-row property (`toExternalEntries()`/`toExternalImages()` strip only the internal `_id` key).

**`discovery-first-scope-expansion-vs-phase-boundary-deferral`** (weight 3, applied by the generator):
- Applied: The live crucible (agent-browser exercise of the classic fragment/preview path) was run to completion (login → post-edit navigation → iframe `contentDocument` inspection, `data-section-id` presence, `getComputedStyle()` on h1) rather than stopping once the templates parsed and the YAML validated. No bug surfaced, so this is the honest clean-pass outcome, not a shortcut to defer findings downstream.

**`test-failures-never-out-of-scope`** (weight 5, applied by the generator on iteration 2, universal):
- Applied: The iteration-1 evaluator's browser check returned red (`overall: failed`) with a concretely diagnosed root cause (stale compiled CSS, not a flaky/environmental failure); the iteration-2 generator fixed it in scope within the same task rather than passing it through or treating the build-optional theme's committed-CSS contract as someone else's problem.
- Applies by analogy: The "stale generated artefact" (compiled CSS) is loaded by the same `schema-generation-invariant` analogy; the fix ran the generator (`npm run build:css`) rather than hand-editing the compiled output.

**`schema-generation-invariant`** (weight 3, applied by the generator on iteration 2):
- Applied: `public/css/app.css` is a script-generated committed artefact (`npm run build:css`, wrapping Tailwind CLI). The fix ran the generator rather than hand-editing the compiled CSS, consistent with the lesson's "run the generator rather than hand-editing the artefact" discipline (though the canonical examples cite `generate:schema`/`generate:tokens`, not a Tailwind build, the analogy holds: when a committed artefact is stale, re-run the generator that produced it).

**`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4, applied by generator and evaluator):
- Applied: agent-browser was the sole browser-gate for the preview-fragment crucible (both iterations). No Playwright regression spec was authored for this task. The live-render smoke tests (populated-state, empty-state, preview-iframe) and the iteration-2 visual parity verification (computed styles, full-page screenshots, Sage-twin A/B) all ran via agent-browser + contentDocument inspection.

### No Coordination Notes to Carry Forward

The Phase 6 progress sweep found no standing `COORDINATION-NOTE (open):` markers deferred from predecessor tasks. Session 28 (skt-6-1, the prior Phase 6 task) carries no open coordination notes. This task's own findings (the build-optional-theme CSS rebuild discipline and the manual `_sek_data` testing envelope requirement) are carried forward as suggested process improvements to skt-6-1's or a new shared testing-note handoff, not as open coordination notes requiring downstream fix authority.

### Next Action

- Update task index: mark skt-6-2 as `status: passed`, `failure_count: 0` (zero failures — this task passed on iteration 2).
- Update assumption validation log: A3 and A6 remain `Pending` with partial evidence recorded (both advance to `Confirmed` at skt-6-review gate).
- No diagram evaluation: task's `diagrams` array is empty.
- Next task: skt-6-3 (classic PHP sections 4-6, same `lessons: [cross-source-schema-parity]` and build-optional theme).
