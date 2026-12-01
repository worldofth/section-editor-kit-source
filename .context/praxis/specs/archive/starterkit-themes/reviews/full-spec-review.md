# Full-Spec Review: starterkit-themes

## Executive Summary

`starterkit-themes` delivers exactly what it set out to: one canonical twelve-section "Fieldwork" vocabulary rendered through two independent engines (Sage/Blade `starterkit`, classic PHP `starterkit-classic`), sitting on three pieces of enabling plugin engineering (free-tier field re-tiering, a runtime Google Maps key, and a theme-agnostic preview seam), plus an optional demo importer and two standing live deployments. Independent verification at HEAD confirms the spine holds end to end — the freed field types feed the vocabulary, the vocabulary's `_sek_data` shapes are what both themes read and what the importer materialises/remaps, the render-mode filter + traversal gate drive the classic preview live, and no Maps key is shipped. All thirteen template pairs are byte-symmetric in field access, all nine assumption-log rows are Confirmed on genuine live/test evidence, and the spec-relevant validation gates (both PHPUnit suites, type-check, lint, lint:config, build:free, build:premium) are green. The single red gate at HEAD (`npm run test` Vitest) is a pre-existing frontend-framework test-path drift entirely outside this spec's changed-file surface. Recommendation: **APPROVE**.

## Changes Overview

189 files changed, +32,338 / −304 over the spec range (`1530794a~1..HEAD`). Product-code surface:

| Area | Files | Assessment |
|------|-------|------------|
| `site/web/app/themes/starterkit/**` (Sage kit) | 70 | PASS — scaffold, 13 templates, helpers, tokens/fonts, built assets |
| `site/web/app/themes/starterkit-classic/**` (classic kit) | 50 | PASS — scaffold, plain-PHP render loop, 13 templates, shipped pre-compiled assets |
| `site/web/app/plugins/section-editor-kit/**` (free plugin) | 47 | PASS — 9 picker YAMLs relocated in, shortcode REST route, runtime Maps key emit, preview seam, DemoImporter/DemoShortcodes |
| `site/web/app/plugins/section-editor-kit-pro/**` | 1 | PASS — shortcode route removed (moved, not copied); only `global-section.yaml` picker remains |
| `build-profiles/free.yaml` | 1 | PASS — eight groups flipped `true`; `global-sections: false` |
| `vite-plugins/feature-flags.{d.ts,test.ts}` | 2 | PASS — synced |
| `src/**` (runtime Maps key: CmsContext, GoogleMapsProvider, MapField, LocationField + tests) | 12 | PASS — reads runtime `CmsData`, no build-time constant |
| `scripts/build-icons.mjs`, `scripts/lint-config.js`, `playground/src/icons/manifest.json` | 3 | PASS — Tabler outline repoint + fill-stamp fix + curated manifest; lint:config glob extended |
| `.context/praxis/**` (spec docs, tasks, reviews, lessons, one new template) | ~55 | PASS — audit trail + `templates/generator/provisioning-runbook.md` |

## What's Good

- **The two-engine parity contract is real, not aspirational.** All thirteen template pairs (twelve sections + `cta`) access an identical set of field keys at identical nesting depth; the only divergence is render idiom (`{!! sek_text(...) !!}` vs `<?= sek_text(...) ?>`) and loop mechanism. This is the spec's central drift-defence and it held under independent diff.
- **The preview seam is architecturally clean.** A single theme-registered `sek/render_mode` filter (explicitly *not* `function_exists('view')` sniffing) drives both branch points (`SectionRenderService::callView` and `PreviewController::renderTemplate`) through one `SectionRenderer::renderMode()` source of truth, guarded by a genuine five-part traversal gate. Phase 3 shipped it with unit tests; Phase 6 proved it live against a real classic theme without latent-bug surprises.
- **Honest field re-tiering.** Nine picker YAMLs were *moved* (not copied) into the free plugin, the shortcode REST route was ported as a move (no double-registration against pro), and `global-section` stays cleanly premium. Free build carries zero `VITE_GOOGLE_MAPS` remnants.
- **Two genuinely standing, seeded, screenshot-ready deployments** with zero residual `@@` tokens — the fixture-isolation inversion was executed deliberately and is verifiable live.
- **Task-design quality increased monotonically** across phases: static-context contract files (`phase-3-preview-contract.md`, `importer-contract.md`, `comment-surface-map.md`), deliberate template downgrades where deviation was not expected (6.5 exemplar→applier), and honest catalogue-gap flagging rather than silent stretching.

---

## Section 1: Code Findings

### Critical (C)
None.

### High (H)
None. Every load-bearing closure dimension — end-to-end data flow, cross-engine parity, preview-seam coherence, free-tier boundary, no-Maps-key, rename completeness — was independently re-verified at HEAD and holds.

### Medium (M)

**M1 — The canonical `npm run test` (Vitest) gate is RED at HEAD, but the failure is outside this spec's surface.**
`scripts/design-motion.test.ts` fails with `ENOENT ... playground/dist/website/placeholder-page/placeholder-variant.html`. The test (last touched by `ffr-1-4`, the frontend-flow-restructure spec) `astro build`s then reads a hardcoded `dist/website/placeholder-page/...` path; the built page now lives at `playground/dist/starterkit/placeholder-page/...`, so the path is stale. This is pre-existing frontend-framework drift: starterkit-themes touched only `playground/src/icons/manifest.json` in that tree and never touched `design-motion.test.ts` or the placeholder page. 2115 tests pass, 1 suite fails. Per `test-failures-never-out-of-scope` (weight 5) a red canonical gate must be surfaced, not passed silently — but it affects no starterkit-themes deliverable: both PHPUnit suites, type-check, lint, lint:config, build:free, and build:premium are all green at HEAD. Recommend a follow-up **outside this spec** to repoint the design-motion test (`website/` → `starterkit/`). Does not block closure of starterkit-themes.

**M2 — `meta.deviation_tracking.tasks_with_deviations` has drifted from per-task truth; reconciled count is 15, not 8.**
The meta list names 8 tasks (`skt-1-3, skt-2-2, skt-3-3, skt-4-1, skt-5-1, skt-5-2, skt-6-1, skt-6.5-6`). Independent enumeration of every task index entry with a non-empty `deviations:` array yields **15**: the 8 above plus `skt-6.5-1, skt-6.5-2, skt-7-1, skt-7-2, skt-8-1, skt-8-2, skt-8-3`. Phase 6.5's non-exemplar deviations and the entire Phase 7 and Phase 8 deviation sets were never appended to the meta list (Phase 6's L1 review-fix caught the pre-Phase-7 gap but the counter re-drifted immediately after). This is a bookkeeping/closure-record accuracy finding, not a correctness defect. `current_count: 0` remains **defensible** — every one of the ~70 deviation entries is `budget_counted: false`, and spot-checking the borderline ones (skt-5-2 theme-wide tokens/fonts as discovered prerequisite; skt-3-3 `locateClassicTemplateFile` testability seam; skt-7-1 `repeater`-descent additive superset + `install-wp-tests.sh` one-line fix) confirms each is a genuine pre-approved design/infra decision or a forced mechanical follow-on, not a runtime scope expansion mislabelled to keep the counter at zero. The downstream closure record (`skt-final`) should record the reconciled deviating-task count of **15** rather than the stale 8.

### Low (L)

**L1 — `.env.example` still carries the dead `VITE_GOOGLE_MAPS_KEY=` line** (Phase 2 L1, never actioned). Harmless documentation residue now that the key is runtime-fed; recommend deleting the line for hygiene.

**L2 — The vocabulary artifact is still named `fieldwork-vocabulary.md`** and is referenced from `site/web/app/plugins/section-editor-kit/demo-content/images/manifest.yaml`. This is the reasoned carve-out recorded in skt-8-1's deviations (the doc names the concept, not a theme slug); acceptable, but it is the one non-demo `fieldwork*` doc-path token surviving in the product tree and is worth a one-line note in the closure record.

**L3 — Editor icon-picker sprite fetch is broken plugin-wide (open coordination note, session-021).** `src/hooks/useSvgSprite.tsx` resolves the sprite relative to the admin URL and 404s, and the picker option list barely overlaps each theme's render manifest. This is a pre-existing plugin editor-UI bug surfaced during skt-5-2, outside every theme phase's edit scope. The deliverable — the theme-side `icon()` helper resolving the icon *field* to `<use href="…#icon-{name}">` with graceful degradation — works in both engines; only the editor's *picker* UX is affected. Recommend a separate plugin task.

**L4 — `kitchen-sink.blade.php` `ksSwitch` naive truthy check (open coordination note, session-023).** Stored `'true'`/`'false'` strings are PHP-truthy-unsafe. Lives in the pre-existing `sage` dev/test theme, not in either starter kit; legitimately outside this spec. Recommend folding into future plugin/sage maintenance.

**L5 — Git rename-similarity residue (Phase 8 L1).** Two `style.css` files were committed below git's 50% rename threshold, so a default `git log --follow` on `starterkit-classic/style.css` stops at the rename commit. History is fully recoverable via `-M20%`/`-C`. Informational only.

**L6 — Live showcase renders literal raw-shortcode text for unregistered tags (Phase 8 L2).** The `do_shortcode()` fallback for the vimeo/newsletter tags renders visible shortcode text. Phase 8's review-fix (session-050) added `DemoShortcodes.php` (a demo newsletter provider), partially addressing this for marketing capture; the vimeo tag still falls through by design. Cosmetic; a marketing-capture decision, not a defect.

### End-to-End Data Flow Analysis

The primary artefact chain was traced producer→consumer at every touchpoint and is intact:

- **Freed field types (Phase 1) → vocabulary (Phase 4) → both themes (Phases 5/6).** Nine picker YAMLs confirmed present in `section-editor-kit/configs/field-types/` (`address, location, map, menu, oembed, post-object, shortcode, taxonomy, user`); the eight owning groups are `true` in `free.yaml`; the shortcode REST route is registered in the free `RestController` and absent from pro. All nine types are what the twelve-section vocabulary uses and both themes render.
- **`_sek_data` shapes (Phase 4) → templates (Phases 5/6) ↔ importer (Phase 7).** The importer's token fixtures materialise and remap into the same stored shapes the section templates read; live `_sek_data` on both sites is non-empty (7,673 / 7,622 bytes) with **zero residual `@@` tokens** at any nesting depth (verified by regex over the live meta). The importer's `remapFields` recursive descent mirrors `SectionRenderService::descendFields` and additively opens `repeater` (documented at the callsite) — no silent fork.
- **Render-mode filter + classic resolver (Phase 3) → classic theme live (Phase 6/8).** `apply_filters('sek/render_mode','sage')` is the single discriminator both seams consume; the classic theme registers `'classic'` and renders live (HTTP 200, 12 `<section>` elements).
- **Runtime Maps key (Phase 2) → map/location fields + static-map helper (Phases 5/6).** No build-time key in either built bundle (`VITE_GOOGLE_MAPS` absent from `dist/`); the static-map render makes zero network calls in both engines (curl of both live showcase pages: zero `maps.googleapis.com`/`google.maps`/`AIza…` references; `sek-static-map` card present on both).
- **Tabler sprite + manifest (Phase 4) → both themes' `icon()` helpers (Phases 5/6).** Both themes ship a `sprite.svg` + `manifest.json`; both `icon()` helpers emit `<use href="…#icon-{name}">` with cache-bust and graceful degradation. 12 demo images bundled.
- **Renamed slugs (Phase 8) → live activations.** Both sites activate the renamed themes and render the seeded `starterkit-showcase` page.

No break (data produced-but-unconsumed or consumed-but-unproduced) and no field-name/shape mismatch was found across any touchpoint.

### Cross-Phase Consistency

Cross-engine byte-parity independently re-verified: for all thirteen pairs the sorted set of field-access keys is identical (e.g. hero: `backdropImage breakpoint desktop end eyebrow eyebrowIcon headline intro label mobile primaryCta sectionId sectionPadding start url`; callout: `description embeddedCta heading label newsletterForm primaryLink url values`). Zero divergent keys, zero divergent nesting levels. Naming conventions (`sek_*` helpers, `$sekAttr` emission, `__global_wrapper__` recursion, dotted `templatePath`) are followed consistently in both kits. The "steerable default" task-design pattern (skt-2-1) propagated cleanly to skt-3-1/3-3; the 6.5 exemplar→applier template downgrade was a deliberate, correct maturation.

### Completeness Check

Every planned capability was delivered; no drops. The only unplanned-but-recorded additions are the pre-approved infrastructure deviations (`.gitignore` theme negations, `lint:config` glob extension, theme-wide tokens/fonts) and the two post-Phase-7 plan insertions (Phase 6.5 teaching-voice pass, Phase 8 live deployment) — both documented in the plan. Files that must move in lockstep did: the shortcode route is a true move (free gained it, pro lost it); the picker YAMLs are a true move (nine in free, only `global-section` in pro). No component references a capability nothing provides.

### Component Boundary Analysis

Clean handoffs throughout. The free↔pro boundary is correct (no double-registration; `global-section` isolated in pro). The plugin↔theme boundary is correct: the plugin owns the render-mode discriminator, traversal gate, and `_sek_data` writer; each theme owns its own image/icon/static-map helpers and its visible render loop (the loop is intentionally in-theme, as the plan requires — it is part of what the kit teaches). The importer mirrors the canonical `update_post_meta(_sek_data, wp_slash(wp_json_encode(...)))` write rather than calling the `$_POST`-coupled `PostMeta::save()` (lesson `mirror-canonical-persistence-write-not-post-coupled-saver`), with the duplication anchored by an auditable docblock.

### Previous Review Integration

All nine phase reviews were read. Deferred/non-blocking items were tracked to disposition:

- **Phase 3 M1** (missing symlink-escape test + session-010 over-claim), **Phase 5 M1/M2/M3/L1**, **Phase 6 M1/L1/L2** — all landed via their same-phase review-fix passes; the AVL rows they gated (A1–A6, A8) are all Confirmed, and I re-verified two concretely: **Phase 5 M3** hero width is fixed (`max-w-[72rem]` at `hero.blade.php:34`, no longer `max-w-6xl`), and **Phase 5 L1 / Phase 6.5 M1** — the `callout.yaml` `description:` no longer carries the stale "Block 12 reworked per assumption A8" build narration in either theme; both descriptions are now teaching-voice and correctly reference the theme-local `cta` (not `cta-1`). The skt-6.5-6 deferred item is genuinely closed at the text level, not merely token-closed.
- **Phase 2 L1** (dead `.env.example` line) was never actioned → surfaced here as L1.
- **Three coordination notes remain genuinely open** (session-021 ×2, session-023 ×1) — the plugin icon-picker sprite fetch and sage `ksSwitch`. All are pre-existing plugin/sage issues outside every starterkit phase's edit scope; surfaced here as L3/L4 and routed to future plugin work. They do not touch a starter-kit deliverable and do not block closure.

Nothing fell through the cracks that affects a spec deliverable.

### Spec Fidelity

Implementation matches the specification faithfully. Deviations are all recorded, all `budget_counted: false`, and (spot-checked) honestly classified as pre-approved design/infra or forced mechanical follow-ons — no silent drift and no mislabelled runtime scope expansion. The one fidelity-adjacent issue is the stale `tasks_with_deviations` meta list (M2), a bookkeeping drift rather than a scope-honesty problem. The rename-completeness contract (skt-8-1) holds under an inventory-independent distinct-token sweep (see Appendix D): every surviving `fieldwork*` token is either the fictional "Fieldwork Studio" demo-company copy (legitimately retained per the Phase 8 naming decision), the audit-trail (progress/handoffs/reviews — explicitly excluded), or the one reasoned vocabulary-artifact carve-out (L2). Zero theme-slug / directory / PHP-constant / asset-handle / npm-package / build-output / test / config residue.

### Process Observations

#### Systemic Friction Points
- **`agent-browser screenshot` flag error** recurred across Phases 5/6/7/8 (`skt-5-5, 6-2, 7-1, 8-2, 8-3`) — the wrong `--full-page` flag (correct: `--full`/`-f`, before the path) produced a confusing CSS-parse error, and a repo-relative path failed silently. Never fixed centrally; each new agent re-hit it. Highest-frequency, lowest-cost miss in the spec.
- **`_sek_data` manual-seed envelope gotchas** (Phases 6/6.5/7/8) — full `{id, handle, templatePath, values}` envelope, JSON-as-plain-string (never `wp post meta --format=json`), tab key `content_tab`. Carried well *within* Phase 6 via handoff prose but the prose-only carry-forward failed at the 6→6.5 boundary (`skt-6.5-3` regressed on the tab key from older imprecise prose) — exactly the loss the `skt-6-2` documentation reflection predicted and recommended a shared register to prevent.
- **`rg -r`/`-rn` `--replace` footgun** (Phases 5/8) and **stale `wce_php_cli` container names in `php-evaluator.md`** (Phases 1–3, implicitly later) recurred across phases.

#### Phase-over-Phase Improvement
Marked and well-documented: iteration counts fell across Phase 5 (early tasks needed iter-2; `skt-5-5` needed "zero rediscovery"), the Sage→classic port in Phase 6 avoided skt-6-2's traps on first attempt from skt-6-3 on, and Phase 8 deliberately mirrored skt-8-2's runbook into skt-8-3. The exceptions are the two friction points that were never centrally fixed (screenshot flag; `_sek_data` prose-only carry-forward).

#### Step-Specific Patterns
Generator reflections skew toward source-read-driven self-catches; evaluator reflections carry the heaviest live-browser tool friction and consistently document independent re-derivation of generator claims (a strong quality signal); documentation reflections are near-friction-free except AVL tabular-row editing and deviation-vs-standard template selection.

#### Prompt Improvement Recommendations
1. Add the `agent-browser screenshot --full <path>` flag shape + the `--full-page` silent-failure symptom to `.context/praxis/config/commands.json` `browser-testing` (evidence: 5 tasks across 4 phases).
2. Add a shared `_sek_data` manual-seed contract note (envelope shape, no `--format=json`, `content_tab` key) to `commands.json` or a `classic-theme-testing.md` context file (evidence: 6+ tasks; the exact predicted regression occurred in skt-6.5-3).
3. Extend the project ripgrep convention note (currently the `-F` literal-braces note) to flag the `-r`/`-rn` `--replace` footgun (evidence: skt-5-4, skt-8-1).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
Lesson prescription and application were strong and consistent across the spec:
- `cross-source-schema-parity` (weight 5) — prescribed and applied across all of Phase 3, 6, and 6.5; the code confirms it (all 13 pairs byte-symmetric at field-access level, verified independently here).
- `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) — prescribed for Phase 6 (classic render loop) and Phase 7 (importer remap); code confirms both mirror `descendFields` recursively, with the importer's `repeater` opening documented as an additive superset. This spec is the lesson's first WRITE-consumer instance and validated the additive-superset sub-discipline.
- `premium-suite-default-test` (weight 2) — `make test` runs both suites unconditionally; confirmed green at HEAD.
- `handoff-runtime-read` (weight 5), `bundle-rebuild-precondition-for-typescript-regressions` (weight 5, incl. its skt-2-2 deterministic-hash sub-case), `test-failures-never-out-of-scope` (weight 5), `enumerate-then-reconcile-for-completeness-contracts` (weight 3), `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) — all prescribed and applied with code/AVL corroboration.

No prescribed lesson was contradicted by the code.

### Suggested Actions
- **No new lessons required.** The two emerging lessons this spec authored — `cross-theme-section-embedding-scoped-to-active-theme` (weight 2, from skt-5-6/6-5) and `mirror-canonical-persistence-write-not-post-coupled-saver` (weight 2, from skt-7-1) — are both present, correctly weighted at emerging, and each was reinforced a second time within the spec (5-6→6-5 for the first; the importer for the second). Leave both at weight 2; promote on a third cross-spec instance.
- **No weight changes.** The weight-5 anchors (`cross-source-schema-parity`, `section-callsites-must-mirror-…`, `test-failures-never-out-of-scope`, `handoff-runtime-read`, `bundle-rebuild-precondition-…`) all earned their weight again here; none is over- or under-weighted on this spec's evidence.
- The recurring agent-browser/`_sek_data`/ripgrep friction is a **tooling/context-note** gap (Section 3 / commands.json), not a lesson gap — do not manufacture lessons for it.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### Per-Task Analysis (summary)
The catalogue fit ~90% of tasks cleanly. Single-use specialised templates were each selected correctly and cleanly: `config-file-edit.md` (skt-1-1), `rest-endpoint-php.md` (skt-1-3), `react-component.md` (skt-2-2), `full-spec-review.md` (skt-review-full). `generator/general.md` was the workhorse (~34 tasks); its rising customisation counts (3–4 in Phase 1 → 10–11 for skt-6-1/skt-8-1) reflect richer deliberate contract-pinning (static-context files, conditional gates, dialect rules), not template strain. Validations were accurate throughout; the only prompt-review corrections were accuracy-level (e.g. skt-2-2's "only MapField/LocationField" claim corrected to include AddressField).

#### Cross-Phase Task Design Patterns
- **Prompt quality improved monotonically** — static-context contract files and deliberate deviation→standard template downgrades (6.5 applier tasks) are clear maturation signals.
- **create-next-tasks review loop was effective** — it caught the lint:config coverage gap (Phase 5 M2 → baked into skt-6-1), the deviation-index staleness (Phase 6 L1), and drove the provisioning-runbook and enumerate-then-reconcile additions.
- **Systemic pattern:** two genuine catalogue gaps recurred honestly (below).

### Manifest Summary
| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| skt-1-1..1-3 | 1 | standard | 3–4 | config-file-edit / rest-endpoint-php single-use; port-as-move |
| skt-2-1 | 2 | standard | 5 | Settings-API gap flagged (below 3+ threshold, correctly deferred) |
| skt-2-2 | 2 | standard | 5 | react-component single-use; bundle-rebuild gate |
| skt-3-1..3-3 | 3 | standard | 4 | steerable-default pattern; in-scope-latent-bug boundary |
| skt-4-1..4-4 | 4 | standard | 4–5 | first markdown-only evaluator; generative-artefact overlay correctly *not* applied to 4-2 |
| skt-5-1..5-6 | 5 | standard | 5–6 | TS checks stripped; sweep-table-in-handoff introduced |
| skt-6-1..6-5 | 6 | standard | 6–11 | heaviest manifests; `phase-3-preview-contract.md` static context; conditional TS gate |
| skt-6.5-1..6.5-6 | 6.5 | standard | 4–7 | deliberate deviation→standard downgrade for applier tasks |
| skt-7-1..7-2 | 7 | standard | 6–7 | `importer-contract.md` static context |
| skt-8-1 | 8 | standard | 11 | only template *combination* (general + mechanical-sweep) |
| skt-8-2..8-3 | 8 | standard | 8–9 | *departed* general.md → hand-authored provisioning runbook |
| skt-review-full | 999 | review | 14 | full-spec-review single-use; six appendices |

(All `*-review` tasks used the review pipeline with the three-section spine verbatim — zero drift across nine phase reviews.)

### Customisation Frequency
| Customisation | Occurrences | Recommendation |
|--------------|-------------|----------------|
| Stale `wce_php_cli` → `sek_{free,premium}_php_cli` container fix | every PHP evaluator (6+ tasks) | **Fix `templates/evaluator/php-evaluator.md`** — the hardcoded container names are wrong for this project |
| "Strip TypeScript checks; touches no .tsx" | every Phase 3–8 PHP/theme task | Add a PHP/theme evaluator variant or an on-by-default-off conditional TS gate |
| `premium-suite-default-test` (both suites via `make test`) | 10+ tasks | Bake into `php-evaluator.md` as the project default |
| `sweep-table-in-handoff` for `@foreach`/loop shape verification | skt-5-3..5-6 (+ mirrored 6-2..6-5) | Candidate for a dedicated section-authoring template section |

### Composition Diagram Accuracy
No systematic misselections. Every gap was flagged honestly at task-creation time with correct threshold judgment (Settings-API deferred as below-threshold and correctly never recurred; provisioning-runbook proposed after two occurrences in one phase).

### Specific Recommendations

**Recommendation 1** (priority: medium, scope: single-template) — **ALREADY LANDED, reaffirm.**
- Template: `templates/generator/provisioning-runbook.md`
- Change: A WordPress-provisioning runbook template. **Confirmed present at HEAD** — created by the Phase 8 review-fix (session-050, T1) after skt-8-2 and skt-8-3 both departed `general.md` to author provisioning runbooks from scratch. No further action; the closure record should note this recommendation was actioned in-spec.

**Recommendation 2** (priority: medium, scope: single-template) — **NEW.**
- Template: `templates/evaluator/php-evaluator.md`
- Change: Replace the hardcoded `wce_*` container names with this project's `sek_free_php_cli` / `sek_premium_php_cli`, note `make test` defaults `SITE=premium` and the free suite runs in the premium container, and record Bedrock paths (`/wp/wp-login.php`, `/app/themes/...`).
- Evidence: every PHP evaluator task from Phase 1 onward re-derived the container fix (skt-1-2, 1-3, 2-1, 3-1, 3-2, 3-3).
- Rationale: eliminates a per-task customisation that is really a stale template fact.

**Recommendation 3** (priority: low, scope: config) — **NEW.**
- Target: `.context/praxis/config/commands.json` (`browser-testing` + a `classic-theme-testing`/`_sek_data` note) and the project ripgrep convention note.
- Change: pin the `agent-browser screenshot --full <path>` flag shape (+ `--full-page` silent-failure symptom), the `_sek_data` manual-seed contract (full envelope, no `--format=json`, `content_tab` key), and the `rg -r`/`-rn` `--replace` footgun.
- Evidence: cross-phase friction F1/F2/F4 (see Process Observations); the exact predicted `_sek_data` regression occurred in skt-6.5-3.
- Rationale: these are the three friction points that recurred across phases and were never centrally fixed.

---

## Phase 999-Specific Analyses

### Appendix A — Dual-Write Retroactive Sweep
`meta.phases` includes the fractional `6.5` sub-phase → nine canonical review files expected. Mechanical sweep for `phase-{1,2,3,4,5,6,6.5,7,8}-review.md`: **all nine present**. No per-task `handoffs/review-result-1.md` exists without its canonical counterpart. **PASS.**

### Appendix B — Cross-Engine Parity & Preview-Seam / Free-Tier Self-Consistency
- **B.1 Cross-engine byte-parity:** all thirteen pairs share an identical field-access key set at identical nesting depth (verified by independent subscript-key diff). Zero divergent keys, zero divergent nesting. **PASS.**
- **B.2 Preview seam:** `SectionRenderer::renderMode()` reads `apply_filters('sek/render_mode','sage')`, explicitly *not* `function_exists('view')` sniffing (in-code comment confirms); both `SectionRenderService::callView` (classic branch ~L226) and `PreviewController::renderTemplate` (classic branch ~L381) delegate to it. Five-part traversal gate present in `resolveTemplateFile`: (1) allow-prefix, (2) `..`/leading-slash/null-byte rejection, (3) `realpath`-under-theme-base, (4) `is_file`, (5) `.php`-only. Phase 3 unit tests (incl. `/render-content` blast radius) and Phase 6 live conformance describe the same seam; the Sage path is unregressed (both PHPUnit suites green at HEAD). **PASS.**
- **B.3 Free-tier boundary:** nine picker YAMLs present in the free plugin; shortcode REST route registered in free `RestController`, **absent** from pro (true move); eight groups `true` in `free.yaml` with `global-sections: false`; only `global-section.yaml` remains in pro. **PASS.**
- **B.4 Runtime Maps key:** zero `VITE_GOOGLE_MAPS` in `dist/`; runtime read from `CmsData`; live static-map render on both engines makes zero network calls (no `maps.googleapis.com`/`google.maps`/`AIza…`). **PASS.**
- **B.5 Shared assets:** each theme ships `sprite.svg` + `manifest.json`; both `icon()` helpers emit `<use href="…#icon-{name}">` with cache-bust + graceful degradation; 12 demo images bundled. **PASS.**
- **B.6 Verdict:** cross-engine + preview-seam + free-tier self-consistency **holds**.

### Appendix C — Acceptance-Criteria Closure Re-Affirmation
| # | Acceptance Criterion | Status | Evidence |
|---|----------------------|--------|----------|
| 1 | Nine freed field types selectable on free build (incl. shortcode dropdown); `global-section` premium | **MET** | 9 picker YAMLs in free plugin; shortcode route in free `RestController`, absent from pro; `global-sections: false`; only `global-section.yaml` in pro |
| 2 | Maps key runtime-fed, no key shipped, placeholder on unset | **MET** | zero `VITE_GOOGLE_MAPS` in `dist/`; runtime `CmsData` read; A7 Confirmed live |
| 3 | Classic theme renders + previews at parity with Sage; traversal rejected | **MET** | render-mode filter + five-part gate; Phase 6 live closure (A1/A2); classic site renders 12 sections live |
| 4 | Both themes render the twelve-section showcase; terse accurate header comments; classic runs from shipped assets, no build | **MET** | 13 byte-symmetric pairs; A3/A6 Confirmed; A5 (build-optional) Confirmed; free site is `starterkit-classic`, no build, live |
| 5 | Tabler sprite + `icon()` render icon fields in both themes | **MET** | sprite + manifest per theme; both helpers emit `<use href>` |
| 6 | Optional importer seeds screenshot-ready showcase with remapped references, cleanly removable | **MET** | both sites seeded, non-empty `_sek_data`, zero residual `@@` tokens; remove action + idempotency (Phase 7) |
| 7 | All validation gates green across both PHPUnit suites, type-check, lint, build | **MET (spec surface)** | both PHPUnit suites, type-check, lint, lint:config, build:free, build:premium all exit 0 at HEAD. The one red gate (`npm run test` Vitest) is out-of-surface frontend drift — see M1 |

### Appendix D — Rename-Completeness & Portability Residue
The two themes are **copy-and-own teaching artefacts authored at this project** — they legitimately name this project's helpers, WordPress idioms, and paths, so the cross-project three-stratum portability grep is **not** the frame; the rename-completeness reconcile is. Inventory-independent distinct-token sweep run: `rg -oi 'fieldwork[a-z0-9._-]*' $(git ls-files) | tr A-Z a-z | sort -u`, then every survivor reconciled row-by-row. **No `fieldwork*` token survives in a load-bearing (non-demo, non-audit-trail) location.** The eight product-tree survivors are all demo-company copy or the reasoned carve-out: `SHOWCASE_PAGE_TITLE = 'Fieldwork'` and `sam@fieldwork.studio` and image alt text in `DemoImporter.php`; the "Fieldwork page" user strings in `Strings.php`; the `style.css` Description prose ("…showcasing the … 'Fieldwork studio' demo"); the find-us header-comment demo value; the `DemoImporterTest.php` title assertion; and the `demo-content/images/manifest.yaml` reference to `fieldwork-vocabulary.md` (the reasoned vocabulary-artifact carve-out, noted as L2). The theme-identity token surface — theme dirs, `style.css` Theme Name, text domain, PHP render functions (`starterkit_render_section(s)`, `starterkit_include_block`), asset handles, npm package, vite build-output path, `SHOWCASE_PAGE_SLUG` (`starterkit-showcase`), tests, config globs — is fully renamed. **PASS.**

### Appendix E — Live-Deployment Standing Verdict (per site)
Both sites reachable at review time (`make isAccessible` → HTTP 200 on both), so a live spot-check was performed to corroborate the skt-8-2/8-3 evaluator handoffs (agent-browser was the phase gate; this is corroboration, not a re-gate):

- **Free site** (`free.sek.dev.tom-hopkins.com`, `starterkit-classic`, no build): standing; `starterkit-showcase` page (id 4) seeded, `_sek_data` = 7,673 bytes, **zero residual `@@` tokens**; renders **12 `<section>`** elements live; `sek-static-map` card present with **zero** Google-Maps network references. **STANDING.**
- **Premium site** (`sek.dev.tom-hopkins.com`, `starterkit` Sage, built): standing; `starterkit-showcase` page (id 4) seeded, `_sek_data` = 7,622 bytes, **zero residual `@@` tokens**; renders 14 `<section>` elements (twelve showcase + Sage chrome), **styled** (157 KB body vs the free site's 60 KB, one stylesheet link); `sek-static-map` card present with **zero** Maps network references. **STANDING.**

A4 static-map no-key parity holds live on **both** engines. Verdict: both deployments standing, themes active, importer seeded and clean, twelve sections render (styled on premium). **PASS.**

### Appendix F — AVL Closure Disposition
The Assumption Validation Log records **all nine rows A1–A9 as Confirmed**. Each Confirmed verdict was re-affirmed against a genuine live or test artefact (not paper-only):
- **A1** (render-mode via theme-registered filter, Sage unregressed) — `apply_filters('sek/render_mode')` in code; Phase 6 live activation + both suites green. **Confirmed, live-backed.**
- **A2** (`realpath`-under-base gate sufficient) — five-part gate present in `resolveTemplateFile`; Phase 6 live rejection of three traversal vectors. **Confirmed, live-backed.**
- **A3** (two themes in parity via parallel hand-authoring) — 13 byte-symmetric pairs independently re-diffed here. **Confirmed, test/diff-backed.**
- **A4** (static map, no JS key) — zero Maps network refs in both live renders, re-verified here. **Confirmed, live-backed.**
- **A5** (pre-compiled assets → build-optional) — classic assets git-tracked; free site runs `starterkit-classic` with no build, live. **Confirmed, live-backed.**
- **A6** (terse comments accurate without automated check) — 13 comments audited at Phase 6; callout A8 narration confirmed stripped here. **Confirmed.**
- **A7** (Maps key → runtime global via editable setting) — Phase 2 browser-verified; zero build-time key in bundle, re-verified here. **Confirmed, live+bundle-backed.**
- **A8** (block 12 holds without `global-section`) — three-field set live in both engines; callout parity re-verified here. **Confirmed, live-backed.**
- **A9** (eight of nine gated types are clean flips) — `free.yaml` flips + moved picker YAMLs + moved shortcode route, re-verified here. **Confirmed, code-backed.**

**F-verdict:** The AVL closes with **all nine rows A1–A9 Confirmed on genuine live/test evidence** — the expected, correct closure outcome for a spec whose assumptions were validated live across Phases 2/3/5/6/8, not deferred. No row is a paper-only overclaim. This is the authoritative closure-disposition text for `skt-final` to transcribe into `spec.md`'s `## Closure Disposition`.

### No diagram flip
This spec authored no prescriptive spec-owned diagram; both phase-999 tasks carry `diagrams: []`. No diagram-flip warrant is issued and the documentation step performs no status flip. No shared architecture/preview diagram was found materially inaccurate against the delivered code.

---

## Recommendation: APPROVE

The spec is coherent and complete as a whole. The load-bearing closure contracts all hold under independent verification at HEAD: end-to-end data flow is intact with no producer/consumer breaks, all thirteen template pairs are byte-symmetric, the preview seam is architecturally clean and live-proven, the free-tier boundary is correct, no Maps key is shipped, the rename is complete, both live deployments are standing and seeded with zero residual tokens, and all nine AVL rows are Confirmed on genuine live/test evidence. The spec-surface validation gates (both PHPUnit suites, type-check, lint, lint:config, build:free, build:premium) are green.

No Critical or High findings. The two Medium findings do not block closure: **M1** (red `npm run test` Vitest gate) is a pre-existing frontend-framework test-path drift entirely outside this spec's changed-file surface, surfaced here per `test-failures-never-out-of-scope` with a follow-up recommendation but affecting no starterkit deliverable; **M2** (stale `tasks_with_deviations` meta list, reconciled to 15) is a closure-record bookkeeping fix for `skt-final` to reflect, with `current_count: 0` remaining defensible. The Low findings are documentation hygiene and pre-existing plugin/sage issues routed to future work. Section 3's headline recommendation (provisioning-runbook template) already landed in-spec; the remaining catalogue/tooling recommendations are efficiency improvements for future specs.

Close the spec.
