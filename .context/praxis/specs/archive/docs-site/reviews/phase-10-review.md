# Code Review: docs-site - Phase 10: Post-review remediation (opt-in fix, global-sections depth, image UX, CLI + REST cleanup)

## Summary

Phase 10 discharges the gaps a human review of the deployed docs site and the running plugin surfaced. Unlike the docs-only Phases 5–9.5, this is a **MIXED** phase spanning product PHP code, docs prose, seeded captures, an Astro integration, a CLI rename, and a page removal. Seven work tasks:

- **ds-10-1** (PHP product code) — gated the free plugin's edit-screen takeover (`remove_post_type_support`, the `use_block_editor_for_post` filter, the render/empty-state wiring) on `MetaBox::hasConfig()`, so an unconfigured post type keeps its native editor while `main.yaml` still applies to all; paired positive/negative PHPUnit tests + agent-browser reproduction.
- **ds-10-2** (docs) — made the per-post-type opt-in explicit and reconciled always-on takeover prose across three pages.
- **ds-10-3** (docs + captures) — net-new `global.yaml`-in-theme enablement prose + two seeded captures (nested global-section edit screen; global-section field in a page edit).
- **ds-10-4** (Astro integration) — a click-to-enlarge image lightbox, wired once via `injectScript('page', …)`, self-contained, reduced-motion-gated.
- **ds-10-5** (captures) — tighter recrops, the topbar-artifact fix, a new add-section clipboard shot, and a two-way manifest reconcile (26 records).
- **ds-10-6** (CLI rename) — `cli/bin.js` → `cli/sek-cli.js` via `git mv` with all references updated; built artifact `sek.js` and package-lock third-party hits untouched.
- **ds-10-7** (docs removal) — removed the app-internal REST reference page + reconciled links; code hardening deferred to `plans/rest-security-hardening.md`.

This is a first review (no prior `phase-10-review.md` exists). The phase is exceptionally clean: all four applicable validation suites are green, the safety-relevant PHP gating is correct and locked down by paired tests, prose is truthful against live source, product-tier discipline holds, and the CLI/REST cleanups are residue-free. Findings are one re-carried out-of-scope product note (Medium), plus Low carry-forwards. **Recommendation: APPROVE.**

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `section-editor-kit/includes/MetaBox.php` | +31 | PASS — `register()` gated on `hasConfig()`; new `shouldUseBlockEditor()` returns incoming value unchanged for unconfigured types |
| `section-editor-kit/section-editor-kit.php` | +12/-6 | PASS — blanket `__return_false` replaced with config-gated callback at priority 10, 2 args |
| `section-editor-kit/tests/MetaBoxTest.php` | +70 | PASS — 4 new paired positive/negative + catch-all tests |
| `section-editor-kit/tests/PluginActivationTest.php` | +18/-8 | PASS — stale unconditional assertions updated to gated reality |
| `docs-site/src/content/docs/getting-started/install.mdx` | ±13 | PASS — gated-reality note added |
| `docs-site/src/content/docs/defining-sections/sek-yml.mdx` | +7 | PASS — theme-level vs per-post-type opt-in distinguished |
| `docs-site/src/content/docs/core-concepts/global-sections.mdx` | ±9 | PASS |
| `docs-site/src/content/docs/defining-sections/global-sections-authoring.mdx` | +69 | PASS — net-new `global.yaml` enablement prose, tier-disciplined |
| `docs-site/src/lib/lightbox/{integration.mjs,lightbox.client.js}` | +146 | PASS — self-contained, grounded in installed source |
| `docs-site/src/styles/lightbox.css` | +88 | PASS — reduced-motion-gated cross-fade |
| `docs-site/astro.config.mjs` | +5/-3 | PASS — lightbox integration + customCss; REST sidebar entry removed |
| `docs-site/src/assets/screenshots/manifest.yaml` | ±222 | PASS — 26 records, two-way reconciled, +3 new shots |
| 24 screenshot PNGs | recrop/new | PASS — all non-zero; 18 recropped, 3 new |
| `cli/{bin.js => sek-cli.js}` | R100 | PASS — git mv, history preserved |
| `cli/vite.config.js`, `cli/lib/strings.js`, `package.json`, `README.md` | ±4 | PASS — all refs updated; `sek.js` artifact name untouched |
| `docs-site/.../reference/rest-endpoints.mdx` | -74 (deleted) | PASS — no dangling refs; code untouched |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | Root type-check does not traverse `docs-site/`; docs is an isolated sub-package. CLI is plain ESM. |
| Lint | N/A | No lint gate in scope for this phase's tasks. |
| Tests (php-test) | PASS | `make test` — free suite 550 tests / 1786 assertions (1 pre-existing skip); premium suite 257 tests / 1342 assertions. Both OK. |
| Tests (cli-test) | PASS | `cd cli && npm test` exit 0. |
| Tests (docs-test) | N/A | Not in this phase's validations arrays; docs-build is the gate. |
| Build (docs-build) | PASS | `cd docs-site && npm run build` exit 0. Only the two pre-existing baseline warnings (`@astrojs/sitemap` `site` unset; `Entry docs → 404`), unchanged by this diff. |

The `Deprecated: strpos/str_replace null` and `wp_is_block_theme called incorrectly` lines in the php-test log are pre-existing WP-core/PHP-8 harness noise, not test failures.

## What's Good

- **The PHP gating is the load-bearing change and it is done exactly right.** All three takeover surfaces consult one config-presence source (`hasConfig()`); the `use_block_editor_for_post` callback returns the **incoming** value unchanged for unconfigured types (not a hardcoded `true`, not still `__return_false`); the `main.yaml` apply-to-all catch-all is preserved (no per-type allowlist introduced); and the design is locked down by paired positive/negative tests plus a dedicated catch-all test.
- **Genuine negative testing.** `negative-enqueue-assertion-discipline` was adapted from asset-enqueue to editor-support/block-editor: every gated assertion has its opposite. A positive-only test could not catch a gate silently leaking the takeover onto every post type; the negatives are the ones that fail if the gate ever reverts.
- **Live-source grounding throughout.** The lightbox mechanism, `ConfigLoader::getConfigForPostType` main-fallback, and `getGlobalContentTypeConfig` behaviour were each verified against installed source (byte/line-checked by the ds-10-4 evaluator), not memory or WebFetch.
- **The lightbox road-test is real, not asserted.** A specific bug (tabindex-cleanup-on-synchronous-removal, deferred to `blur`) was found and fixed mid-session — stronger evidence of an actual behaviour test than a clean pass-through.
- **Residue-free cleanups.** CLI rename: zero `bin.js` references remain, all read `sek-cli.js`, `sek.js` artifact and package-lock third-party hits untouched, `git mv` history preserved. REST removal: page deleted, sidebar entry gone, zero dangling `/reference/rest-endpoints/` links, product REST code untouched.
- **Truthful, tier-disciplined prose.** The opt-in docs describe the gated reality with the two opt-in levels distinguished (theme via `.sek.yml`; per-post-type via a resolving config) and no invented per-post-type `.sek.yml` key. The `global.yaml` enablement is framed as theme-author authoring, explicitly *not* a build-flag/feature-flag/gating mechanism.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — Shipped premium Section-Usage / Mass-Migration features may be non-functional against editor-saved posts (re-carried, out-of-scope for this docs spec).**
The ds-10-5 capture pass surfaced (session-038) that `POST /sek/v1/usage/rebuild` returns success but inserts zero rows: `UsageIndexer::extractSections()` requires `"__kind": "tabs"` at the top-level container, but persisted `_sek_data` stores `{"page_tabs": {"content_tab": {...}}}` with no `__kind` key. If accurate, the premium Section-Usage index (and, by extension, Mass-Migration usage targeting) does not detect sections in posts saved through the editor.
*Failure scenario:* an operator on the premium build clicks "Rebuild index" against real editor-authored content and gets an empty ranked table / no migration targets. This is genuinely a **product** defect, not a docs defect. It lives in `section-editor-kit-pro/includes/UsageIndexer.php`, entirely outside the docs-site spec's edit boundaries, and cannot be fixed within this phase. **Disposition: re-carry explicitly** (template option (c)) — it belongs to a future plugin-code task/spec. Surfaced here as Medium so it does not vanish and reaches `ds-review-full` and a follow-up. It does **not** block this phase (the docs correctly ship the shot as a usable empty-state and this phase changed no premium plugin code). See Appendix A.8.

### Low (L)

**L1 — spec.md still enumerates the removed REST-endpoints page (carry-forward for full-spec review).**
`spec.md:129` (Phase 8 deliverable list) and `spec.md:151` still list "REST endpoints (free + premium, badged)" as an authored reference page. ds-10-7 removed that page. This is a spec-record inconsistency, not a live defect (the AVL and acceptance criteria are unaffected). The ds-10-7 prompt anticipated exactly this as a `ds-review-full` carry-forward; recording it here so the full-spec review reconciles the spec's Reference enumeration with the shipped set.

**L2 — Two ds-10-3 full-page admin captures remain `selector: full`, un-recropped.**
`premium-global-section-edit-nested` and `editor-global-section-field` (both authored in ds-10-3) carry `selector: full` — the same "too-broad admin shot" class ds-10-5 was scoped to tighten. They are legitimately outside ds-10-5's frozen recrop-candidate list (ds-10-5's task folder predates ds-10-3's captures), and the new lightbox (ds-10-4) makes full-page shots click-to-enlarge readable, so this is cosmetic. Optional: a future top-up could crop these to the relevant admin pane. (The remaining four `selector: full` entries — `editor-empty-state`, `premium-global-sections-list`, `frontend-render-free-hero`, `frontend-render-premium-cta` — are legitimately full-surface captures.)

### Process Observations

#### Common Friction Points

- **agent-browser has no CSS-selector-scoped screenshot mode** (ds-10-5). The generator re-derived the `get box <selector>` → PIL-crop workaround and the `selector: viewport` manifest convention from two existing manifest comments, rather than from a codified recipe. The technique worked cleanly once established but cost startup cycles.
- **Section-Usage Rebuild diagnostic detour** (ds-10-5). ~8–10 calls were spent discovering the live Rebuild button indexes zero rows (the M1 root cause) before falling back to direct `wp-eval` seeding for the capture.
- **Line-wrap-spanning prose defeats per-physical-line regex** (ds-10-2). The prescribed opt-in sweep regex missed `install.mdx`'s `"replaces the\n default editor…"` because `rg` matches per physical line; a second pass caught it via the explicit-target list.

#### Effective Patterns

- **Live re-read before edit** caught the empty-state characterisation error in the ds-10-1 prompt (finding-corrects-assumption) instead of coding past it.
- **Prescribed `rg` sweeps that matched live state exactly** (ds-10-6: 14 hits across 7 files at the cited line numbers; ds-10-7: pre/post-edit zero-residue) made the enumerate-then-reconcile lesson cheap to apply.
- **opus bump for the one safety-relevant product-code task** (ds-10-1 generator) was a sound risk-reduction choice for the subtle callback-return-value and catch-all-preservation requirements.

#### Prompt Improvement Recommendations

See Section 3 Specific Recommendations (RECIPE.md crop-technique codification; static capture-context pre-warning about the non-functional Rebuild button).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

- **ds-10-1** — prescribed: `negative-enqueue-assertion-discipline`, `config-enablement`, `spec-assumption-verification`, `test-failures-never-out-of-scope`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `fixture-isolation-for-round-trip-tests`, `handoff-runtime-read`, `agent-git-discipline`. **All confirmed by code evidence**: the paired negative tests exist (MetaBoxTest.php); the gate delegates to real runtime config resolution; the empty-state assumption correction is recorded as a deviation; `make test` green both suites; the browser repro was an agent-browser reproduction (positive + negative + byte-exact fixture revert), not Playwright; `git status -- site/` clean of the `main.yaml.disabled` fixture.
- **ds-10-2** — `spec-assumption-verification`, `enumerate-then-reconcile-for-completeness-contracts`. Confirmed: the line-wrap deviation was surfaced by the completeness sweep's second pass; cross-references reuse the existing `#post-type-configs` anchor (no invented headings).
- **ds-10-3** — `spec-assumption-verification`, `config-enablement`, `fixture-isolation-for-round-trip-tests`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `capture-evidence-verified-not-re-run-for-asset-gates`. Confirmed: the second global-section entry point was found by reading React source; fixtures (post 23, seeded global row) hard-deleted post-capture per manifest comments; enablement prose matches `ConfigLoader::getGlobalContentTypeConfig` (reserved handle, no `main` fallback, `sections` required, nested-global rejected).
- **ds-10-4** — `verify-framework-specifics-against-installed-source`, `spec-assumption-verification`, `test-failures-never-out-of-scope`. Confirmed: every cited Astro/Starlight identifier verified line-for-line by the evaluator against `node_modules`; both rejected routes verified real-but-insufficient.
- **ds-10-5** — `capture-evidence-verified-not-re-run-for-asset-gates`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `fixture-isolation-for-round-trip-tests`, `enumerate-then-reconcile-for-completeness-contracts`. Confirmed: manifest is a 26-record two-way reconcile; fixtures reverted (`git status` clean at eval time); two out-of-scope findings correctly carried as greppable open notes.
- **ds-10-6** — `enumerate-then-reconcile-for-completeness-contracts`, `test-failures-never-out-of-scope`. Confirmed: zero-residue sweep, cli-test + docs-build green.
- **ds-10-7** — `enumerate-then-reconcile-for-completeness-contracts`, `spec-assumption-verification`. Confirmed: pre/post-edit zero-residue sweep, deferral plan verified to exist.

No lesson was claimed-but-contradicted, and no non-prescribed lesson was clearly violated.

### Suggested Actions

- **No new lessons recommended.** The phase's patterns (negative-assertion pairing, live-source grounding, enumerate-then-reconcile, fixture isolation, agent-browser reproductions) are all already captured as prescribed lessons and were applied faithfully. Codifying the two friction fixes below is a **template** change (Section 3), not a lesson.
- **No weight adjustments.** `negative-enqueue-assertion-discipline` (weight 3) earned its keep this phase but a single strong application does not warrant a bump.
- **No deprecations or merges.** All prescribed lessons were live and effective.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **ds-10-1** — The most heavily customised task (6 customisations reshaping `generator/general.md` into a PHP behaviour-gating brief with an embedded file:line current-state map, `php-evaluator.md`, and an opus generator bump). Prompt effectiveness was high: the generator produced exactly the three-surface gate intended, and the one inaccuracy (empty-state "fires for a configured type with zero sections") was caught by the mandated live re-read and recorded as finding-corrects-assumption. Validations were complete (both php-suites + agent-browser Phase 2).
- **ds-10-2/-7** — `general.md` + `evaluator/prompt.md`; small, well-bounded edits. The ds-10-2 line-wrap miss is a general MDX-content-sweep hazard (see below).
- **ds-10-3/-5** — `general.md` + `evaluator/prompt-markdown-with-browser-roadtest.md`; the browser-roadtest evaluator variant fit the capture shape well.
- **ds-10-4** — `general.md` + `evaluator/prompt.md`; the two-route framing in the prompt was accurate about existence but incomplete about sufficiency — the generator correctly extended to `injectScript` and the evaluator verified all three routes.
- **ds-10-6** — `generator/refactor.md` + `evaluator/prompt.md`; the prescribed `rg` sweep matched live state exactly, the cleanest task of the phase.

### Manifest Summary

| Task | Base Pipeline | Generator / Evaluator | Customisations | Template Deviations |
|------|--------------|------------------------|----------------|---------------------|
| ds-10-1 | standard-pipeline.yaml | general.md / php-evaluator.md | 6 | general.md reshaped as PHP behaviour-gating brief; opus generator bump (ds-10-review fix-all) |
| ds-10-2 | standard-pipeline.yaml | general.md / prompt.md | 6 | MDX opt-in-prose reconciliation brief |
| ds-10-3 | standard-pipeline.yaml | general.md / prompt-markdown-with-browser-roadtest.md | 5 | net-new prose + seeded-capture brief |
| ds-10-4 | standard-pipeline.yaml | general.md / prompt.md | 5 | Astro-integration + installed-source-verify brief |
| ds-10-5 | standard-pipeline.yaml | general.md / prompt-markdown-with-browser-roadtest.md | 5 | recapture + manifest two-way reconcile brief |
| ds-10-6 | standard-pipeline.yaml | refactor.md / prompt.md | 5 | git-mv rename + zero-residue sweep brief |
| ds-10-7 | standard-pipeline.yaml | general.md / prompt.md | 5 | page-removal + link-reconcile brief |

### Pattern Observations

- **Customisation candidates**: None. Every task is a bespoke remediation of a distinct human-review gap; the customisation counts reflect intentional per-task briefs, not a repeated shortfall in one base template. No single template needed the same workaround in 2+ tasks.
- **Context removal candidates**: None observed — the phase uses the settled empty-`context[]` + annotated in-prompt runtime-read-list shape.
- **Optional step candidates**: None — no pipeline step was skipped in 2+ tasks.
- **Handoff format candidates**: None — all handoffs parsed cleanly downstream (the documentation-step greppable-token discipline from ds-9-review held; open notes landed as canonical line-start tokens).

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/RECIPE.md` (screenshot capture recipe) § the screenshot/capture-method section.
- **Change**: Codify the `get box <selector>` → PIL-crop workaround and the `selector: viewport` manifest-local convention as the canonical recrop technique (with the `crop.py` shape), since agent-browser has no native CSS-selector-scoped capture mode.
- **Evidence**: ds-10-5 re-derived this from two inline manifest comments (`process-reflection-generator.md`); ds-10-5's own third deviation formalised `selector: viewport` ad hoc.
- **Rationale**: Every capture/recrop task currently reinvents the technique; a codified recipe removes the startup cost and standardises the `viewport` literal.

**Recommendation 2** (priority: low)
- **Template**: the capture-task static context (whichever `*-sources.md` a future usage/mass-migration capture task loads) § seeding guidance.
- **Change**: Pre-warn that the live "Rebuild index" button indexes zero rows against editor-saved `_sek_data` (the M1 `__kind` mismatch) and that direct `wp-eval` seeding is the known-working path.
- **Evidence**: ds-10-5 spent ~8–10 calls diagnosing this before the wp-eval fallback.
- **Rationale**: Saves the diagnostic detour on any future populated-usage capture, until M1 is fixed in plugin code.

**Recommendation 3** (priority: low)
- **Template**: `templates/generator/general.md` § the completeness-sweep / enumerate guidance (or the MDX-content-task brief).
- **Change**: Note that prose-matching `rg` sweeps match per **physical line**, so a phrase spanning a source line-wrap can be missed; pair the regex sweep with an explicit-target-line list for MDX content edits.
- **Evidence**: ds-10-2 needed a second regex pass to catch `install.mdx`'s line-wrapped "replaces the\n default editor…".
- **Rationale**: Prevents a silent completeness gap on any future MDX prose-reconciliation task.

---

## Phase 10-Specific Analyses

### A.1 — Takeover gating correctness (ds-10-1)

Verified against the shipped diff and tests:

- **All three surfaces gated on `hasConfig()`.** `register()` returns early unless `hasConfig($post_type)` (MetaBox.php:25). `use_block_editor_for_post` is now `[$metaBox, 'shouldUseBlockEditor']` (priority 10, 2 args), which consults `hasConfig($post->post_type)`. The render/empty-state surface degrades via `getConfig()===null` (unchanged; correctly the truly-unconfigured branch). **PASS.**
- **The block-editor callback returns the incoming value UNCHANGED for an unconfigured type** — `return $useBlockEditor;` (MetaBox.php:50), not a hardcoded `true`, not still `__return_false`. Locked by `test_should_use_block_editor_returns_incoming_value_for_unconfigured_post` (asserts both `true→true` and `false→false`). **PASS.**
- **`main.yaml` still applies to ALL post types.** `ConfigLoader::getConfigForPostType` (lines 84–86) still falls back to the `main` config for any post type ≠ `'main'`; no per-type allowlist introduced. Locked by `test_main_yaml_makes_takeover_apply_to_all_post_types`. **PASS.**
- **Paired positive+negative PHPUnit test exists and both suites are green.** MetaBoxTest.php gains editor-support pair + block-editor pair + catch-all guard; `make test` green (free 550 / premium 257). **PASS.**
- **`PluginActivationTest.php` stale assertions updated.** `test_block_editor_filter_is_registered` now asserts `__return_false` is gone AND a callback is still registered; `test_classic_editor_filter_is_applied` renamed to `..._retains_native_editor_for_unconfigured_post` and asserts the incoming value is returned unchanged through the real bootstrap filter. **PASS.**
- **agent-browser reproduction** recorded positive takeover (page, `sekEditor:true, gutenberg:false`) and negative native-editor retention (`main.yaml` renamed away → `gutenberg:true`, no stripped empty-state screen), with byte-exact fixture revert and clean `git status -- site/`. **PASS.**

### A.2 — Opt-in prose truthfulness (ds-10-2)

`install.mdx:31` — "SEK only replaces the block editor for a post type when a config resolves for it — a file for that post type, or a theme-wide `main.yaml` catch-all … An unconfigured post type keeps its native WordPress editor, even once the plugin is active and the theme has opted in." `sek-yml.mdx:28–33` distinguishes the **binary theme-level opt-in** (`.sek.yml` exists with both keys — "no per-post-type block") from the **separate per-post-type condition** (a config resolves). This matches ds-10-1's shipped behaviour exactly, describes the two opt-in levels, and invents no per-post-type `.sek.yml` key. No page implies an always-on takeover. **PASS.**

### A.3 — Global-sections enablement + product-tier discipline (ds-10-3)

The `global.yaml` enablement prose (`global-sections-authoring.mdx:20–66`) is framed as **theme-author authoring enablement** — "A theme does this the same way it configures any other content type: by adding a `global.yaml` file … an ordinary post-type config file, not a separate switch or setting screen." It is truthful against the premium source (`ConfigLoader::getGlobalContentTypeConfig` comment/behaviour: reserved `global` handle, no `main` fallback, `sections` field required, nested-global rejected — all reflected in the prose). The product-tier anti-grep for `feature-flag|build-flag|gating|tree-shake|allowlist|compile|bundle` returned only one hit, "propa**gating**" (false positive) — **no tier-leak recurrence** of the ds-4-2/ds-6-1 shape. Both new captures are present and non-zero (`editor-global-section-field` 114K, `premium-global-section-edit-nested` 74K), embedded in `global-sections-authoring.mdx:106,130`, and two-way-wired in the manifest (`consumedBy: defining-sections/global-sections-authoring`). Fixture isolation recorded (post 23 + seeded global row hard-deleted; manifest comments note the ids 404 today). **PASS.**

### A.4 — Image lightbox (ds-10-4)

Mechanism grounded in installed source: `injectScript('page', …)` verified against `astro/dist/types/public/integrations.d.ts:305,324` and traced through the dev/SSR + static-build page-script pipeline (evaluator line-checked each citation independently). Both alternative routes (Starlight `MarkdownContent` override; rehype wrapper) verified real-but-insufficient. **No external runtime asset** — one hand-authored dependency-free IIFE + one local CSS via existing `customCss`; `package.json` unchanged; CDN/font/fetch grep empty. Recorded road-test shows click-to-open, Escape close, click-outside close, readable width-first enlargement (inline ~630px vs popup full-viewport, WP-admin text legible), scrollable tall images, and focus return — with a genuine mid-session bug found+fixed. Reduced-motion respected (the only `transition` is inside `@media (prefers-reduced-motion: no-preference)`). Wired **once** in `astro.config.mjs`, zero per-page MDX edits. **PASS.**

### A.5 — Recapture pass + manifest (ds-10-5)

Recrops landed (18 PNGs); the `editor-inactive-fields-panel` topbar artifact was confirmed already-fixed and its stale `selector: full` reconciled to `selector: viewport` (metadata-only). The new `editor-add-section-clipboard` shot is present (47K) and wired into `history-and-clipboard.mdx:64`. The manifest is a clean non-zero two-way index of **26 records** (all PNGs present, zero under/over-wiring, zero orphans, verified by the generator's script and the evaluator). The completeness total (26) is derived from the reconcile-table sum, not re-counted in prose (ds-9.5-review T1 satisfied). Six `selector: full` entries remain: four legitimately full-surface (empty-state, global-sections-list, two frontend renders), and two ds-10-3 admin captures outside ds-10-5's frozen scope — logged as **L2** rather than silently omitted. **PASS** (with L2 noted).

### A.6 — CLI rename completeness (ds-10-6)

Zero-residue sweep: `rg 'bin\.js'` across the repo (excluding node_modules/dist/package-lock) → **NONE**. Every reference reads `sek-cli.js` (package.json script, vite entry, strings.js comments, README, 3 docs pages). Built artifact `fileName: () => 'sek.js'` **untouched**. `package-lock.json` retains its 2 third-party `.bin` hits (untouched). Rename detected as **R100** and `git log --follow cli/sek-cli.js` chains back through `sba-3-3 → sba-2-2 → ti-3.5-*` — full history preserved (post-commit `git log --follow` is the correct check here per the template's Git-History Preservation Audit). cli-test + docs-build green. **PASS.**

### A.7 — REST page removal + deferral (ds-10-7)

`reference/rest-endpoints.mdx` deleted (`D` in `--name-status`, via `git rm`); the astro.config sidebar entry removed; `rg 'rest-endpoints' docs-site/src` → **NONE** (dangling bullets in render-pipeline.mdx and mass-migration.mdx removed, index.mdx LinkCard reworded); docs-build green (Starlight link validation is the backstop). The manifest orphaned no shot (rest-endpoints consumed none after ds-9.5-6 pinned usage-list to config-editor). Product REST endpoint **code was untouched** (no REST controller in the diff). `plans/rest-security-hardening.md` exists (5.7K) with explicit `Status: Deferred to its own spec` and `Origin` lines naming the docs-vs-code split. The spec.md Reference-enumeration inconsistency is recorded as **L1** for `ds-review-full`. **PASS.**

### A.8 — Coordination-note closure (cross-cutting)

`rg 'COORDINATION-NOTE \(open\)'` across `progress/` yields exactly three live notes:

1. **`[ds-9-1 → domain-binding]` (session-023:179)** — `astro.config.mjs` `site` unset; no concrete URL exists in the repo. **Legitimately re-carried** (option (c)): the domain-binding surface belongs to a not-yet-run step. Confirmed still valid (astro.config `site` remains unset; `@astrojs/sitemap` warning persists in every build log). Re-carried unchanged.
2. **`[ds-10-5]` UsageIndexer zero-rows (session-038:42)** — see **M1**. Real product defect; premium plugin source is out of this docs spec's boundaries → **re-carried explicitly** and surfaced as Medium so it reaches a follow-up. Not silently carried.
3. **`[ds-10-5]` free-showcase deprecation-banner (session-038:44)** — cosmetic PHP/WP-core notice cropped out of committed images; not investigated further. **Re-carried explicitly** (option (c)); cosmetic, no fix owed in this phase.

No earlier note silently regressed: the four `[ds-9-1]` re-carries were correctly resolved/closed (session-023 now shows only the domain-binding note open); the ds-9.5-8 `[ds-9.5-1] cli.mdx` path-leak note was closed by the ds-9.5-review fix wave (no live token in progress/). ds-10-7 correctly emitted **no** note (the hardening deferral is a standalone future-spec plan, not a sibling-task drift). All open notes are dispositioned.

---

## Recommendation: APPROVE

Phase 10 is a clean, well-executed mixed-surface remediation. The one safety-relevant change — gating the free plugin's edit-screen takeover — is correct on all three surfaces, preserves the `main.yaml` catch-all, returns the incoming block-editor decision unchanged for unconfigured types, and is locked down by genuine paired positive/negative tests with a live agent-browser reproduction. All four applicable validation suites are green (php-test both suites, cli-test, docs-build). The docs prose is truthful against shipped behaviour and holds product-tier discipline; the lightbox is grounded in installed source, self-contained, and reduced-motion-gated; the CLI rename and REST removal are residue-free with history preserved and product code untouched.

No Critical or High findings. The findings are:
- **M1** — a re-carried, out-of-scope premium-plugin defect (Section-Usage/Mass-Migration may be non-functional against editor-saved posts) that cannot be fixed in this docs spec and is correctly deferred to a follow-up; it does not block this phase.
- **L1** — a spec.md Reference-enumeration inconsistency to reconcile at `ds-review-full`.
- **L2** — two full-page admin captures that could optionally be tightened (readable via the new lightbox).

None require a review-fix pass before proceeding. Minor items are best folded into `ds-review-full` (L1) and future capture/plugin work (L2, M1).
