# Code Review: starterkit-themes - Phase 5: Sage/Blade starter kit

## Summary

Phase 5 authors the new **Fieldwork** Sage/Blade theme (`site/web/app/themes/fieldwork/`) across six tasks: skt-5-1 scaffolds the theme (headers/bootstrap, `.sek.yml` + `config/post-types`, byte-faithful copies of the Sage render-loop partials, Vite/Tailwind + enqueue, and the `sek_image*` / `icon()` / `sek_static_map()` helpers); skt-5-2 through skt-5-6 author the twelve top-level showcase section templates plus one embeddable `cta` section. This is the **Sage half of the two-theme parity contract** — every field definition, stored-data-shape access, header comment, and Tailwind surface here is the reference Phase 6's classic-PHP kit must mirror, so the review weighted stored-shape access correctness and the twelve-template convention above all else.

All six tasks passed. skt-5-3, skt-5-5, and skt-5-6 each needed a second evaluator iteration (a `<p>`-in-`<p>` + `max-w-6xl` non-compile fix in 5-3; a single-quoted `\xHH` em-dash bug in 5-5; the `cta-1`→`cta` reachability fix that closes A8 in 5-6); skt-5-1/5-2/5-4 passed on iteration 1. The phase is the empirical crucible for assumptions **A4** (static map, no Maps JS/key) and **A8** (block-12 rework, no `global-section`) — both were exercised live and closed **Confirmed** — and it advances **A3** (parity) and **A6** (comment accuracy) to Partially Confirmed (Sage side only; full closure is Phase 6).

The implementation quality is high: the load-bearing stored-shape accesses (children `values`-nesting, sections `values`-nesting, tabs tab-handle nesting, repeater-flat, the switch-stores-a-string trap, the four relational shapes) are all **correct**, and each was verified in the generator handoffs against the source-of-truth React field component rather than inferred from the vocabulary doc. Findings are three Medium and one Low, all small and mechanical, none touching the data-access correctness that was the phase's dominant risk. Two of them (hero `max-w-6xl`; callout.yaml stale "cta-1") are already-identified carry-forwards; the other two (stale spec.md AVL; lint:config coverage gap) are surfaced here.

## Changes Overview

All 161 changed files land under `site/web/app/themes/fieldwork/` with exactly two exceptions, both legitimate: `site/.gitignore` (+1, a pre-approved `!web/app/themes/fieldwork/` negation mirroring the sage precedent) and `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` (a spec artifact, block-12 prose corrected in skt-5-6 iter-2). **No file under `site/web/app/themes/sage/` or under any plugin was edited** — boundary containment holds.

| File / group | Changes | Assessment |
|------|---------|------------|
| `resources/views/blocks/*.blade.php` (13 templates) | +1099 | PASS — all carry the three-part header comment; all root `<section>` carry `{!! $sekAttr !!}`; all stored-shape accesses correct |
| `resources/views/blocks/*.yaml` (14 configs) | +810 | PASS — all lint-clean when linted directly (13 blocks + `cta`); `callout.yaml` line 6 stale "cta-1" (L1) |
| `app/helpers.php` | +120 | PASS — `icon()` degrades gracefully; `sek_static_map()` is network-free (A4) |
| `resources/views/partials/sek-section*.blade.php` | +32 | PASS — byte-faithful copies of the Sage recursive-descent walker; `$sekAttr` contract preserved |
| `app/setup.php` / `filters.php` / Providers / Composers | +291 | PASS — scaffold; `Post.php` composer added in-scope (latent blog-index fatal) |
| `bin/build-icons.mjs`, `resources/icons/manifest.json`, `public/icons/sprite.svg` | +109 | PASS — 12-symbol manifest ↔ 12 sprite symbols exact; `map-pin` present |
| `vite.config.js` / `tailwind.config.js` / `resources/css/*` | +655 | PASS — Relume-overridden Tailwind maxWidth scale is the root cause of M3 |
| `site/.gitignore` | +1 | PASS — pre-approved negation |
| `spec.md` | 0 | **FAIL — AVL not updated for A3/A4/A6/A8 (M1)** |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No `.ts`/`.tsx` touched anywhere in the phase; stripped from every task's validations correctly |
| Lint (lint:config) | PASS (with coverage gap) | Canonical `npm run lint:config` passes but scans **`themes/sage/` only** — never reaches `themes/fieldwork/` (M2). Linting the fieldwork tree directly: 13 block YAMLs + `main.yaml` all pass, 0 failed |
| Tests (php-test) | PASS | skt-5-1 regression guard: both plugin suites green — free `514 tests, 1604 assertions, 1 skipped`; premium `257 tests, 1342 assertions, 0 failures`. Scaffold + `.gitignore` change do not regress the Sage-path suites |
| Build | PASS | `public/build/manifest.json` present; arbitrary `max-w-[72rem]`/`[48rem]`/`[42rem]`/`[64rem]` compile into `app-*.css`; `max-w-6xl` does NOT (M3) |
| Browser | PASS | Every section browser-verified in the free editor per task; A4 (no `maps.googleapis.com` network request) and A8 (Add-CTA control reachable, embedded copy renders, shortcode expands) confirmed live in skt-5-6 iter-2 |

## What's Good

- **Stored-shape access is correct everywhere, and provably so.** The phase's dominant failure mode — a `@foreach`/compound access reading a key the stored shape doesn't carry (renders blank, no compile-time signal, propagates to Phase 6) — did not occur. Every load-bearing nesting is right: team `$member['values']['name']`, callout `$instance['values']['heading']`, faq `$data['detailTabs']['process']['heading']`, and flat repeater access for features/plans/articles/gallery. I independently re-verified the two highest-risk against source: `RepeaterField.tsx` `toExternalEntries()` (`entries.map(({ _id, ...rest }) => rest)`) strips only `_id` → rows are flat; `ChildrenField.tsx` `createEmptyValues` builds `{id, handle, values: {...}}` → children/sections are `values`-nested. The templates match both.
- **The switch-stores-a-string trap was caught and handled.** `pricing.blade.php` reads `popular` with `($plan['popular'] ?? false) === true || ($plan['popular'] ?? '') === 'true'` — the sweep table traced `SwitchField.tsx` (`checked ? 'true' : 'false'`) and `PostMeta.php` (no server-side bool cast, raw string round-trips) and correctly rejected the naive truthy check that would treat the string `"false"` as PHP-truthy. This is the single most impressive correctness catch in the phase.
- **The four relational shapes (post-object/taxonomy/user/menu) — absent from kitchen-sink — were traced to their `.tsx` components,** not guessed: `related-articles.blade.php` guards the `post` `|null` case, uses `href="#"` for the menu (no canonical URL), and reuses a single studio author, each decision grounded in `PostObjectField.tsx`/`TaxonomyField.tsx`/`UserField.tsx`/`MenuField.tsx`.
- **A4 is genuinely network-free.** `sek_static_map()` builds a deterministic inline card via `sprintf()` + `esc_html()` with the `map-pin` sprite glyph — no `<script>`, no `maps.googleapis.com`, no key read. Verified by grep of the render path + helper and by the evaluator's live `<script src>` enumeration (only `fonts.googleapis.com` appears).
- **A8 held with an honest remediation.** The three-field set (`sections` + `shortcode` + `link`, no `global-section`) is structurally sound; iteration 1's discovery that a `sections: [cta-1]` restriction to a *sage* section is unreachable under fieldwork (ConfigLoader scopes discovery to the active theme) was fixed properly — by authoring a theme-local `cta` section, not by reaching cross-theme — and the fix is documented with a Phase-6 forward-warning.
- **`oembed` resolves theme-side** via `wp_oembed_get()` with a false-guard and a plain-link fallback (showreel), exactly as the contract requires — never a raw dumped URL.
- **Recursive-descent walker copied byte-faithfully.** `sek-section.blade.php`/`sek-sections.blade.php` reproduce the Sage `__global_wrapper__` recursion and the `$sekAttr` contract verbatim rather than re-deriving it — the right move per `section-callsites-must-mirror-reconciliations-recursive-descent`.
- **Header comments are terse, ordered, and accurate** across all twelve templates — the A6 discipline held under its first real multi-template test.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. (The stored-shape access correctness that would have produced High findings is clean throughout — see What's Good.)

### Medium (M)

**M1 — spec.md Assumption Validation Log not updated for A3/A4/A6/A8 despite empirical closure this phase.**
`spec.md` (`.context/praxis/specs/starterkit-themes/spec.md`, lines 103–108) still records A3, A4, A6, A8 with `Current Status = Pending` and empty `Validated When / Method / Outcome` columns. But skt-5-6's documentation step closed **A4 = CONFIRMED** and **A8 = CONFIRMED (with remediation)** with grounded browser evidence, and advanced **A3 / A6 = Partially Confirmed (Sage side)**. `spec.md` was never touched in any Phase 5 commit (`git log d798694e~1..HEAD -- spec.md` → empty). The documentation handoff's own claim that it "documented all four assumption validations" landed in the session file and handoffs, not in the spec contract. Per the base template's Assumption-Validation-Log dimension, an unchanged "Pending" row for a now-validated assumption is a Medium finding — future readers (and the Phase 6 author, who inherits A3/A6) read the AVL, not the session prose. Fix: edit the four AVL rows — A4/A8 to Confirmed with the skt-5-6 evidence, A3/A6 to a "Partially advanced — Phase 5" status mirroring the A1/A2 row shape. This is a spec.md edit, not a code change.

**M2 — `lint:config` canonical command never scans the new theme; the section YAMLs skt-5-2…5-6 introduce were never machine-validated by the gate their `validations:[lint-config]` names.**
`package.json` line 21 hardcodes `node scripts/lint-config.js site/web/app/themes/sage/resources/views/blocks && … themes/sage/config/post-types`. Running `npm run lint:config` validates **sage's** 11 blocks + 3 post-types and never reaches `themes/fieldwork/`. Every Phase 5 task carried `lint-config` in its validations array, but for skt-5-2…5-6 that check ran against sage, not the YAMLs those tasks authored. The gap is coverage-only, not hidden breakage: pointing the linter at the fieldwork tree directly passes all 13 block YAMLs + `main.yaml` (I reproduced this), and each evaluator ran that direct-fallback lint as a compensating check. But the *canonical* command — the one a future agent runs verbatim — is blind to the theme, and **Phase 6's classic theme (a third `blocks/` tree) inherits the identical gap**. This is precisely the pattern `premium-suite-default-test` warns against (a canonical validation gate that silently skips the surface under test). Fix: extend `scripts/lint-config.js`'s scan targets (or the npm script) to cover every theme's `blocks/` + `config/post-types`, or add a covering check; do it now so Phase 6 is covered from the start. skt-5-1's evaluator correctly pre-flagged this as non-blocking-per-prompt, but it should not persist past the phase that added a second theme.

**M3 — `hero.blade.php` `max-w-6xl` does not compile; the flagship hero renders full-bleed instead of the intended constrained/centred width.** (known carry-forward, skt-5-2)
`hero.blade.php:34` uses the standard-scale utility `max-w-6xl` on its content grid. `@relume_io/relume-tailwind` **overrides** (does not extend) `theme.maxWidth` to `{xxs,xs,sm,md,lg,xl,xxl,full}`, so `max-w-6xl` is not a valid class and is absent from the built CSS (I confirmed: `rg 'max-w-6xl' public/build/assets/app-*.css` → 0 hits, while `max-width:72rem` is present). The eyebrow/headline/CTA column therefore has no max-width constraint and spans the viewport — a visible layout regression on the convention *exemplar* block, and the lone template still using the standard scale (the other eleven all use compiling arbitrary values like `max-w-[72rem]`). skt-5-3's evaluator hit and fixed the identical defect in `testimonial`/`showreel` and flagged hero's copy as out of its boundary; skt-5-6's evaluator re-flagged it. Fix: `max-w-6xl` → `max-w-[72rem]` (one line). Ranked Medium because it is a real front-end defect on the reference block that will be visually mirrored into Phase 6 if left; it is mechanical and pre-identified.

### Low (L)

**L1 — `callout.yaml` top-level `description` still says "cta-1".** (known carry-forward, skt-5-6)
`callout.yaml:6` reads "an embedded **cta-1** heading/body", stale after skt-5-6 iteration 2 corrected the embed target from sage's `cta-1` to the fieldwork-local `cta`. The field-level description (line 12: "not sage's cta-1"), the blade header comment, and the vocabulary doc are all correct; only the top-level one-liner is stale. Editor-facing description text, low impact. Fix: "cta-1" → "cta" (one word). Flagged non-blocking by skt-5-6's evaluator.

### Process Observations

#### Common Friction Points

- **Preview-mechanism rediscovery (5-2, 5-3).** Multiple agents independently rediscovered that the live preview is the plugin's `/sek-preview/{postId}/full` POST-with-nonce + `document.write` path, NOT WordPress's native `?preview=true`, and that login is Bedrock's `/wp/wp-login.php`. This cost early browser-checkpoint cycles and is a recurring rediscovery tax across the spec.
- **Unlabelled Radix/custom-control triggers (5-2, 5-4).** Color pickers, multiselects, button-groups, and the icon-picker popover required `eval` + native-setter + `dispatchEvent` to drive because triggers carry no accessible name — a systemic browser-testing friction for this plugin's field UIs.
- **Sparse fixture DB (5-4, 5-5).** Relational-field searches (post-object/user/menu) looked broken against an under-populated corpus until agents checked the wp-cli corpus first — an evaluator-time trap, not a code defect.
- **Asset-build omission (5-3).** The generator's first live checkpoint served a stale CSS bundle because `npm run build` was skipped after the edit — the same "compiled bundle is the browser surface" precondition the `bundle-rebuild-precondition-for-typescript-regressions` lesson codifies, here for the theme's own Vite pipeline.

#### Effective Patterns

- **Precedent compounding via `handoff-runtime-read`.** Each section task runtime-read its immediate predecessor's *latest passing* generator handoff (skt-5-4 explicitly read skt-5-3's iteration-2, not iter-1, and thereby avoided repeating the `max-w`/build mistakes). By task 5 the convention and helper-call idioms were fully settled with zero shape churn.
- **Sweep-table-driven negative research.** skt-5-4's highest-value work was *confirming a negative* — that no server-side boolean cast exists in `RestController.php`/`PostMeta.php` — before choosing the strict `popular` check. Verifying against the React source + PHP save path rather than the Blade convention doc is the `sweep-table-in-handoff` discipline working exactly as intended.
- **Evaluator re-drives the exact failing path.** skt-5-6's evaluator re-drove iteration 1's unreachable-control path through the real editor UI rather than trusting the generator's "held as designed" claim, which is what surfaced the ConfigLoader-scoping defect that iteration-1 static analysis missed.

#### Prompt Improvement Recommendations

- **Pin the preview + login mechanics in a shared static-context fragment** (`templates/generator/general.md` browser-testing section, or a spec-local browser-context file) so agents stop rediscovering `/sek-preview/{id}/full` + `/wp/wp-login.php`. Evidence: 5-2 and 5-3 process reflections both narrate the rediscovery.
- **Add a "trace `sections:` restrictions to `ConfigLoader::getSection()` before claiming reachability" instruction** to any task that authors a `sections`/`children` field with a handle restriction. Evidence: skt-5-6 iteration-1's "held as designed" verdict came from template-matching kitchen-sink rather than tracing the restriction to source; a 5-minute source read (no browser) would have caught the cross-theme unreachability. See Section 3 Recommendation 1.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

- **skt-5-3 / 5-4 / 5-5 / 5-6 — `sweep-table-in-handoff` (weight 3), prescribed.**
  - *Self-reported:* each session's `### Lessons Applied` narrates a sweep table tracing every loop/compound access to its source-of-truth React component.
  - *Code evidence:* **confirmed present in all four generator handoffs** and the access patterns in the shipped templates match the shapes the tables claim. skt-5-4's table is the exemplar (6 rows, full `Loop | Candidate | Source-of-truth | Decision | Reason` form): the team `values`-nesting, the pricing switch-string strict check, the dual-range `salaryBand`. skt-5-5 verified all four relational shapes against their four distinct `.tsx` components. skt-5-6 verified the `embeddedCta` `values`-nesting against `SectionsField.tsx`. **The lesson demonstrably prevented the phase's headline failure mode** — skt-5-4's evaluator recorded "no stored-shape corrections were needed; the generator's sweep-table decisions were all correct on the first pass." Highly effective.
  - *Format-drift nuance (not a correctness issue):* skt-5-3's and skt-5-6's table *headers* differ from the literal `candidate/decision/reason` column form (5-3: `… | Confirmed shape | Access pattern used`; 5-6: a 4-column `Candidate | Stored shape | Decision | Reason` variant). All four carry the full substance (candidate → source → decision → reason) and were re-verified live, but the header wording drifts across the cluster.
- **skt-5-1 / skt-5-2 — empty `lessons` arrays.** Noted per the prompt; no alignment findings invented. (Both sessions self-report opportunistically applying `handoff-runtime-read` and `discovery-first-scope-expansion-vs-phase-boundary-deferral` — e.g. skt-5-2's in-scope tokens/fonts prerequisite fix and skt-5-1's in-scope `Post.php` composer — but neither was prescribed, so these are effective-application notes, not discrepancies.)

### Suggested Actions

- **New lesson candidate — "cross-theme section-embedding is scoped to the active theme."** ConfigLoader discovers sections only under `get_template_directory()`; a `sections:`/`children:` field restricted to a handle that lives in a *different* theme resolves to `[]`, and the editor's Add-section control silently returns `null` (never renders) — no error, no compile signal. This bit skt-5-6 iteration 1 and cost a full iteration. It is directly reusable for Phase 6 (whose callout must author its own theme-local embed target) and generalises the `spec-assumption-verification` discipline to a concrete platform invariant. Recommend authoring it (weight 2, category architecture) OR folding it into `spec-assumption-verification` as a named sub-pattern ("verify a `sections:` restriction resolves under the active theme before assuming reachability"). Evidence: skt-5-6 generator-result-2 + session-025.
- **No weight change for `sweep-table-in-handoff`.** Weight 3 is well-calibrated; four clean applications this phase confirm it, but there is no evidence for a bump and the header-format drift (below) is a template-clarity issue, not a weight issue.
- **No deprecations or merges recommended.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **skt-5-1 (scaffold).** Prompt effectiveness: strong. The general.md adaptation for a theme-scaffold shape (Blade/PHP/YAML + Vite/Tailwind, deliverable a *new* theme) worked; the boundary framing (sage is copy-from, never edited; skt-5-1 owns the full 12-handle allowlist) held perfectly across all six tasks. Seven pre-approved deviations absorbed real bring-up gaps (`.gitignore` negation, `Post.php` composer, static-map design) in-scope rather than deferring — correct application of `discovery-first-scope-expansion`. Validations accurate: php-test as the both-suites regression guard caught nothing broken (good — that's the point), and the evaluator explicitly confirmed both suites green.
- **skt-5-2 (exemplar).** Prompt effectiveness: strong. The convention-adherence evaluator dimension worked. The one friction was that skt-5-1's scaffold hadn't wired design tokens/webfonts — skt-5-2 fixed it in-scope as a theme-wide prerequisite (deviation #1), which was the right call but indicates the scaffold task's deliverable list under-specified the token/font layer.
- **skt-5-3…5-6 (sections).** Prompt effectiveness: strong. The per-cluster manifest customisations correctly pre-identified each cluster's highest-risk shapes (5-4 children-nesting, 5-5 tabs + relational, 5-6 sections-nesting + A4/A8) and the sweep-table prescription bound to exactly those. **The one task-design miss: skt-5-6's task-creation reasoning baked in the assumption that `embeddedCta` could restrict to sage's `cta-1`** ("embeds the existing theme cta-1 section") — an unverified cross-theme premise that the ConfigLoader scoping invalidates, costing skt-5-6 an iteration. The task author had the architecture map to answer this at creation time (see Recommendation 1).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| skt-5-1 | templates/base/standard-pipeline.yaml | 5 (theme-scaffold adaptation; 4-predecessor threading; TS-checks stripped, php-test both-suites guard kept; deviation.md; recursive-descent copied not re-derived) | Generator general.md adapted to non-`src/` theme deliverable; 7 pre-approved deviations |
| skt-5-2 | templates/base/standard-pipeline.yaml | 5 (convention exemplar; handoff-runtime-read of 5-1; icon reconciliation; convention-adherence eval dimension; deviation.md) | +tokens/fonts prerequisite (deviation #1); no sweep table (no loops) |
| skt-5-3 | templates/base/standard-pipeline.yaml | 5 (three sections; sweep-table load-bearing; oembed/icon/rating concerns; stored-shape-parity eval dimension) | sweep-table header uses `Confirmed shape/Access pattern` variant; 2 iterations |
| skt-5-4 | templates/base/standard-pipeline.yaml | 5 (children `values`-nesting highest-risk; switch/checkbox/color/range concerns) | Full candidate/decision/reason table; clean 1-iter |
| skt-5-5 | templates/base/standard-pipeline.yaml | 5 (tabs-nesting + four relational shapes vs `.tsx`; date/time opaque scalars; static-tab render) | Full-form table; 2 iterations (`\xHH` em-dash bug) |
| skt-5-6 | templates/base/standard-pipeline.yaml | 6 (A4 + A8 closure dimensions; sections-nesting; shortcode expansion) | 4-column sweep variant; 2 iterations (cta-1→cta reachability) |

### Pattern Observations

- **Customisation candidates:** All six tasks strip the four TypeScript checks from `templates/evaluator/prompt.md` because they touch no `.ts`/`.tsx`. A **"theme-authoring / Blade-section" evaluator variant** (or a documented general.md profile) that ships with TS checks pre-stripped and lint-config + browser + convention-adherence pre-wired would remove six near-identical customisation blocks and is guaranteed to recur across all of Phase 6. (6/6 tasks.)
- **Context removal candidates:** None observed — every threaded predecessor handoff was actually read.
- **Optional step candidates:** None — the deviation.md documentation step was load-bearing every time (each task carried genuine design latitude).
- **Handoff format candidates:** The `sweep-table-in-handoff` **table header wording is not pinned**, so it drifted across 5-3/5-4/5-5/5-6 (three distinct column schemes). The substance was uniform, but a strict cross-task parity read is harder than it should be. See Recommendation 2.

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: `templates/generator/general.md` § the "Predecessor Output" / stored-shape-verification guidance (and the task-creation reasoning for any `sections`/`children`-restriction task)
- **Change**: Add a directive: "When a task authors a `sections:` or `children:` field with a handle restriction, verify at authoring time that the restricted handle is discoverable under the **active theme** (`ConfigLoader` scopes discovery to `get_template_directory()`) — trace the restriction to `ConfigLoader::getSection()` in source before assuming the control is reachable. A restriction to a handle owned by a different theme resolves to `[]` and the Add-section control silently never renders."
- **Evidence**: skt-5-6 task-creation reasoning assumed `embeddedCta` could restrict to sage's `cta-1`; ConfigLoader theme-scoping made it unreachable, costing iteration 1. Phase 6's callout will hit the identical trap without this.
- **Rationale**: The failure is silent (no error, no compile signal) and the check is a source read, not a browser cycle — cheap prevention of a guaranteed-recurring iteration.

**Recommendation 2** (priority: medium)
- **Template**: `lessons/sweep-table-in-handoff.md` (the detail file) and any generator prompt that prescribes it
- **Change**: Pin the canonical table header — `| Loop / access pattern | Candidate shape | Source-of-truth checked | Decision | Reason |` — as a literal, and instruct the generator to use it verbatim.
- **Evidence**: skt-5-3 shipped `Loop | Field/handle | React component verified | Confirmed shape | Access pattern used`; skt-5-6 shipped a 4-column `Candidate | Stored shape | Decision | Reason`; only 5-4/5-5 used the full form. All carried the substance, but the header drift makes cross-task parity audits (and the Phase 6 mirror) harder.
- **Rationale**: The lesson's whole value is making the sweep auditable *by structure*; a pinned header preserves that across tasks and phases at zero correctness cost.

**Recommendation 3** (priority: medium)
- **Template**: `.context/praxis/config/commands.json` `lint-config` entry + `package.json` `lint:config` script
- **Change**: Make the `lint:config` scan target every theme's `resources/views/blocks` + `config/post-types` (glob the themes dir, or list both sage and fieldwork now), so a task carrying `validations: [lint-config]` actually validates the tree it authored.
- **Evidence**: M2 — six Phase 5 tasks named `lint-config` in their validations while the canonical command scanned only sage; Phase 6 inherits the gap.
- **Rationale**: A validation gate that silently skips the surface under test is the exact anti-pattern `premium-suite-default-test` codifies; fixing it before Phase 6 closes the gap for both new themes.

---

## Phase 5-Specific Analyses

### Appendix A — Twelve-Section Parity + Assumption-Closure Table

Columns: **Header** = three-part header comment present + accurate; **`$sekAttr`** = raw echo on the root `<section>`; **Shape** = stored-shape access verified against the generator sweep tables + React components; **Render** = browser-verified against the pinned `.astro`. Verified by direct read of all thirteen `blocks/*.blade.php` + the sweep tables + independent source reads of `RepeaterField.tsx`/`ChildrenField.tsx`/`SectionsField.tsx`.

| # | Section | Header | `$sekAttr` | Shape (access verified) | Render |
|---|---------|--------|-----------|--------------------------|--------|
| 1 | hero | ✅ | ✅ | ✅ scalar + `primaryCta.url/.label` | ⚠️ renders but content full-bleed (M3 `max-w-6xl`) |
| 2 | feature-highlights | ✅ | ✅ | ✅ `features` repeater flat `$row['icon'/'title'/'description']` (RepeaterField) | ✅ |
| 3 | showreel | ✅ | ✅ | ✅ `gallery` flat `$item['thumbnail'/'url'/'alt']`; `reel` via `wp_oembed_get()` guarded | ✅ |
| 4 | testimonial | ✅ | ✅ | ✅ `rating` range(single) number-string, clamped; `<div>`-wrapped wysiwyg | ✅ |
| 5 | team | ✅ | ✅ | ✅ `members` children `$member['values']['name']` (ChildrenField) — never flat | ✅ |
| 6 | pricing | ✅ | ✅ | ✅ `plans` repeater flat; `popular` strict `=== true \|\| === 'true'` (switch-string trap) | ✅ |
| 7 | job-listing | ✅ | ✅ | ✅ `salaryBand` range(dual) `explode(',')`; `skills` select(multiple) array | ✅ |
| 8 | event | ✅ | ✅ | ✅ date/time opaque scalars, `strtotime()` false-guarded | ✅ (fixed iter-2 `\xHH`→`—`) |
| 9 | faq | ✅ | ✅ | ✅ `detailTabs` `$data['detailTabs']['process']['heading']` (TabsField) — never flat | ✅ static first-tab |
| 10 | related-articles | ✅ | ✅ | ✅ `articles` repeater flat `$row['post']` `\|null`-guarded; taxonomy/user/menu vs 4 `.tsx` | ✅ |
| 11 | find-us | ✅ | ✅ | ✅ `address.formatted`; `locationMap` `{lat,lng,address}` → `sek_static_map()` (A4) | ✅ |
| 12 | callout | ✅ | ✅ | ✅ `embeddedCta[0]['values']['heading']` (SectionsField); `shortcode`→`do_shortcode()`; no `global-section` (A8) | ✅ (Add-CTA reachable after iter-2 fix) |
| — | cta (embeddable) | ✅ | ✅ | ✅ scalar `heading`/`description`; fieldwork-local embed target for callout | ✅ |

Note: `callout.yaml` line-6 top-level description carries the stale "cta-1" wording (L1); the header comment, field-level description, and vocabulary doc are all correct.

### Appendix B — Assumption-Closure Disposition (A3 / A4 / A6 / A8)

- **A3 (parity via parallel hand-authoring)** — **Partially advanced, Sage side (correctly not closed).** Only the Sage half of the two-theme contract exists after Phase 5; parity is a two-theme property that cannot close until Phase 6 authors the classic-PHP mirror. skt-5-6's documentation recommended advancing Pending → Partially Confirmed. **Finding:** the spec.md AVL row is still `Pending` with empty columns (M1) — it should read a "Partially advanced — Phase 5" status like A1/A2.
- **A4 (static map, no Maps JS/key)** — **CONFIRMED, grounded, not overclaimed.** `sek_static_map()` builds a network-free inline card; grep of the find-us path + helper shows zero `googleapis`/`google.maps`/key reads; the skt-5-6 evaluator enumerated all `<script src>` (no Maps SDK), and grepped the rendered HTML for `maps.googleapis|google.maps|AIza[…]{35}` → zero. The static render mechanism is named in the disposition. **Finding:** confirmed in the session/handoff but NOT propagated to the spec.md AVL row (M1).
- **A6 (terse comments stay accurate without an automated check)** — **Partially advanced, Sage side.** All twelve Sage templates carry accurate three-part header comments and held under exercise; A6's only guard (terseness discipline, no checker) survived its first real multi-template test. Full closure needs the Phase 6 dual-engine mirror. The one cosmetic drift (callout.yaml line-6 "cta-1", L1) was caught. **Finding:** AVL row still Pending (M1).
- **A8 (block 12 holds with `global-section` removed)** — **CONFIRMED (with remediation).** Block 12 ships the three-field set `sections` + `shortcode` + `link`; `rg -i 'global-section' callout.*` returns only doc-prose mentions of the *exclusion* (zero field usage); the embedded `cta` copy renders and the shortcode expands via `sek_text()`→`do_shortcode()`; the Add-CTA control is reachable live after the iteration-2 `cta-1`→`cta` fix. The redesign latitude (A8 was low-confidence, redesign pre-accepted) was not needed — the field set held; only the embed-target reachability was corrected, honestly recorded. **Finding:** AVL row still Pending (M1). A8 must not be left Pending after its designated crucible — this is the load-bearing instance of M1.

### Appendix C — Open Coordination-Note Disposition

The base-template sweep (`rg 'COORDINATION-NOTE (open)'` over the spec's progress + tasks) returned these live notes; each is dispositioned below. **None were resolved by Phase 5 work**, so all re-carry.

- **session-021 (skt-5-2) — `useSvgSprite.tsx` icon-picker sprite fetch 404s plugin-wide.** Pre-existing, systemic, plugin-scoped (read-only for this spec). **(c) Re-carry** — no starterkit phase owns the plugin's `useSvgSprite`; candidate for a separate plugin task, out of Phase 5/6 theme scope.
- **session-021 (skt-5-2) — icon-picker option list barely overlaps the theme render manifest.** Editors can pick names that render nothing (graceful degradation, same precedent as eyebrowIcon). **(c) Re-carry** — reconciliation would need a TS/picker change, out of theme scope.
- **session-023 (skt-5-4) — `kitchen-sink.blade.php` `ksSwitch` uses the naive truthy check** the pricing template correctly avoided. **(c) Re-carry** — the file is a sage-theme fixture, out of this spec's theme scope; apply the strict pattern if ever edited.
- **session-012 (skt-3-3) — classic `page.php` must emit `wp_footer()` before `</body>`.** Target is **skt-6-1**. **(c) Re-carry** — Phase 6 inherits it.

**Anticipated-but-absent note:** the review prompt flagged a possible skt-5-5 vocabulary-doc-discrepancy note "if one was raised." The sweep found none — session-024's Coordination Notes reads "None." Nothing to carry on that count. The skt-4-1 content-hierarchy stale-comment observation was explicitly declined as a `COORDINATION-NOTE` at skt-4-1 (session-015) and not re-raised in Phase 5; it remains an informational, out-of-theme-scope observation (the `content-hierarchy.md` trailing comment is a frontend artifact) rather than a live coordination note.

---

## Recommendation: REQUEST_CHANGES

The Phase 5 deliverables are sound where it matters most: the twelve-template parity contract is complete, the stored-shape access correctness — the phase's dominant failure mode and the surface Phase 6 will mirror — is clean and provably grounded in the React sources, `$sekAttr` is on every root, A4/A8 closed Confirmed with real evidence, boundary containment holds, and the php-test regression guard kept both plugin suites green. There are no Critical or High findings.

I recommend **REQUEST_CHANGES** rather than APPROVE because three of the four findings will otherwise **propagate into or persist past Phase 6**, and all four are small and mechanical — a single light review-fix pass closes them:

1. **M3** — `hero.blade.php:34` `max-w-6xl` → `max-w-[72rem]` (the exemplar block currently renders full-bleed; its layout is the Phase 6 reference).
2. **L1** — `callout.yaml:6` "cta-1" → "cta" (one word).
3. **M1** — update `spec.md` AVL rows: A4/A8 → Confirmed with the skt-5-6 evidence; A3/A6 → "Partially advanced — Phase 5" (the spec is the contract Phase 6's author inherits; leaving A8 "Pending" after its designated crucible is the load-bearing instance).
4. **M2** — extend `lint:config` (and the `commands.json` entry) to scan the fieldwork `blocks/` + `config/post-types`, so the gate covers the theme before Phase 6 adds a third `blocks/` tree.

None of these require re-authoring any template or re-running the browser gate; the data-access correctness that would justify BLOCK is not in question. After the review-fix lands (and the re-review confirms the four edits), the phase is APPROVE-ready.
