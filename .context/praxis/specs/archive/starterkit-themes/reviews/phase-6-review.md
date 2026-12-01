# Code Review: starterkit-themes - Phase 6: Classic PHP starter kit

## Summary

Phase 6 delivered `fieldwork-classic` — the second engine of the two-theme starter kit — a
classic, non-Blade plain-PHP WordPress theme that renders the same twelve-section "Fieldwork
studio" showcase (plus the embeddable `cta`) through raw PHP `include`s instead of Acorn's
`view()`. It is the **live conformance crucible** the spec designed Phase 3's theme-agnostic
preview refactor to face: the first time the classic-branch seam (`SectionRenderService::callView`
→ `includeClassicTemplate`, `PreviewController::renderTemplate` → `load_template`, the
`sek/render_mode` filter, and the five-part `resolveTemplateFile` traversal gate) met a real
non-Blade theme instead of a synthetic PHPUnit fixture.

The five tasks split cleanly: **skt-6-1** scaffolded the theme (headers/bootstrap, the
`sek/render_mode` → `classic` flip, the visible `inc/render.php` recursive-descent loop, the five
helpers, shipped pre-compiled Tailwind/icon assets, `.sek.yml` discovery + twelve-handle
allowlist) and ran the live conformance test; **skt-6-2 … skt-6-5** authored the twelve section
templates + `cta` in four clusters, each as a byte-for-byte field-access mirror of its Sage/Blade
twin.

The headline result is that **the Phase 3 refactor held under live fire with zero latent preview
bugs**: the entire phase touched no plugin source and no sibling-theme file. The only non-theme,
non-`.context` edits in the whole phase are two infrastructure one-liners — `package.json`
(lint:config glob extension) and `site/.gitignore` (theme negation). The plan budgeted Phase 6 as
the heaviest deviation phase expecting to surface preview bugs; instead the deviation budget stayed
at zero counted deviations and every recorded deviation is a pre-approved design/infrastructure
choice. The independent cross-engine parity audit of all thirteen template pairs came back fully
byte-symmetric. This is a clean phase; the findings below are two Low bookkeeping nits and one
Medium assumption-log closure that this review itself is the designated trigger for.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `themes/fieldwork-classic/inc/render.php` | +157 | PASS — recursive-descent loop mirrors Sage `sek-section`/`sek-sections` partial exactly (`data-sek-sections`, `__global_wrapper__` branch, allow-gate, `$data`+`$sekAttr`-only include, fallback error div) |
| `themes/fieldwork-classic/inc/helpers.php` | +131 | PASS — five helpers (`sek_resolve_attachment_id`/`sek_image`/`sek_image_url`/`icon`/`sek_static_map`) behavioural-parity with the Sage twin; no invented `sek_url` |
| `themes/fieldwork-classic/functions.php` `header.php` `footer.php` `page.php` `index.php` | +249 | PASS — envelope split header/footer (recorded deviation), unconditional `sek/render_mode`→`classic` filter, `sek()->getData()` self-fetch, `wp_head()`/`wp_footer()`+literal `</body>` anchors |
| `themes/fieldwork-classic/blocks/*.php` (13) | +996 | PASS — all thirteen carry `<?= $sekAttr ?>` on root, three-part header comment, field access byte-symmetric with Sage twins |
| `themes/fieldwork-classic/blocks/*.yaml` (13) | +605 | PASS — dialect-agnostic verbatim field-schema copies of the Sage twins; schema-validated by `lint:config` |
| `themes/fieldwork-classic/config/post-types/main.yaml` | +27 | PASS — twelve-handle allowlist verbatim; reached by the post-type lint pass |
| `themes/fieldwork-classic/public/{css/app.css,js/app.js,icons/sprite.svg}` | shipped | PASS — committed pre-compiled assets (A5); sprite symbol-set identical to the Sage build of the same manifest |
| `themes/fieldwork-classic/{resources,bin,tailwind.config.js,style.css,.sek.yml,…}` | scaffold | PASS — build-optional toolchain (Tailwind CLI), tokens/relume/webfont layer |
| `package.json` | +1/-1 | PASS — `lint:config` block-pass glob extended with `fieldwork-classic/blocks` (recorded deviation; closes the Phase-5-flagged gap) |
| `site/.gitignore` | +1 | PASS — `!web/app/themes/fieldwork-classic/` negation (recorded deviation, precedent-following) |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No `.ts`/`.tsx` touched in the phase; conditional TS gate correctly not invoked |
| Lint (eslint) | N/A | No JS/TS source touched |
| Tests (Vitest) | N/A | No React source touched |
| Build (bundle) | N/A | No plugin bundle input touched |
| php-test (both suites) | PASS | skt-6-1 regression guard: free 514 tests / 1604 assertions (1 pre-existing skip), premium 257 tests / 1342 assertions; no new failures — Sage path unregressed |
| lint:config | PASS | Re-run independently this review: block pass 37/37 (includes all 13 `fieldwork-classic/blocks/*.yaml`); post-type pass 5/5 (includes `fieldwork-classic/config/post-types/main.yaml`) |
| Browser (agent-browser) | PASS | Live theme activation, render-mode flip, traversal-vector rejection, full-page + preview-iframe conformance, twelve-section Sage-twin A/B — all via agent-browser, no Playwright |

The php-test result is quoted from skt-6-1's evaluator (both suites green as the regression guard);
`lint:config` I re-ran independently this review (`npm run lint:config` → exit 0, 37/37 block +
5/5 post-type). The browser checks are agent-browser evidence from the five task evaluators; I did
not re-drive the live site but independently confirmed the static preconditions the browser checks
depend on (parity audit, gate methods, sekAttr, boundary containment).

## What's Good

- **The Phase 3 refactor passed its live crucible with zero latent bugs.** The single most
  important outcome of this phase: the classic branch, the render-mode filter, the traversal gate,
  and the `_sek_data`-self-fetch envelope contract all worked live against a real classic theme on
  the first conformance pass. No plugin file was edited in the entire phase. This is the strongest
  possible evidence that the two-point preview seam (skt-3-2/skt-3-3) was designed correctly.
- **Perfect boundary containment.** `git diff d9e04ba8..HEAD` over non-`.context` paths yields
  exactly `package.json` + `site/.gitignore` + the new `fieldwork-classic/` tree. Zero edits to
  `themes/sage/`, `themes/fieldwork/`, or any `plugins/` directory. Focus area 10 holds absolutely.
- **Byte-symmetric cross-engine parity across all thirteen pairs.** An independent field-access
  audit (this review) of every `blocks/<handle>.php` against its `<handle>.blade.php` twin found
  zero divergent keys and zero divergent nesting levels. The load-bearing nestings all mirror
  correctly: team `$member['values'][…]`, faq `$data['detailTabs']['<tab>'][…]`, callout
  `$instance['values'][…]`, event `eventRun` as a `"start,end"` string, testimonial `rating` as a
  single-range scalar, and the four related-articles relational fields.
- **The render loop is a genuine recursive descent, not a fixed-location walker.** `inc/render.php`
  recurses by the section array's own discriminator (`handle === '__global_wrapper__'`) and mirrors
  the Sage `sek-section.blade.php` reference walker line-for-line — including the deliberate choice
  NOT to recurse into a rendered section's own nested `sections`/`children`/`tabs` (callout reads
  `embeddedCta[0]['values']` directly, exactly as the reference does). The header comment
  explicitly reasons about this being the correct application of the recursive-descent lesson.
- **The gate is reused, never re-implemented.** The loop calls the plugin's own
  `SectionRenderer::isAllowedPath()` + `resolveTemplateFile()` rather than hand-rolling a weaker
  check, and `fieldwork_include_block()` matches `includeClassicTemplate()`'s static-closure
  `($__file,$data,$sekAttr)`-only scope contract exactly.
- **The iter-1 failure on skt-6-2 is the gate working as designed.** The stale committed CSS
  (h1 rendering 16px instead of 45px because 45/69 Tailwind tokens were missing from the un-rebuilt
  `public/css/app.css`) was caught by the browser check, failed honestly, and fixed in-scope by a
  CSS-only rebuild — `test-failures-never-out-of-scope` applied correctly, no red gate passed
  through.
- **Parity discipline is auditable by structure.** Every section generator handoff embeds the
  prescribed candidate/decision/reason parity table (`Section | Field | Sage Blade line | React
  component verified | Confirmed shape | PHP access`), with the React field-component source-of-
  truth cited per loop shape (e.g. `RangeField.tsx` non-dual branch for testimonial `rating`).

---

## Section 1: Code Findings

Categorised by severity, numbered within each severity. There are no Critical or High findings —
the phase's deliverable is byte-symmetric with its reference and touched no plugin surface.

### Critical (C)

None.

### High (H)

None. The cross-engine parity audit (the highest-value correctness check for this phase — a
divergent key renders blank with no compile-time signal) returned zero divergences across all
thirteen pairs; the render-loop descent fidelity, the `<?= $sekAttr ?>`-on-every-root check, and
the boundary-containment check all pass without exception.

### Medium (M)

**M1 — A3 and A6 remain `Pending` in the Assumption Validation Log; this review is their
designated closure trigger.** `spec.md` rows A3 (two-theme parity via parallel hand-authoring) and
A6 (terse header comments stay accurate without a checker) still read `Current Status: Pending`,
with the closing sentence "Will advance to Confirmed at skt-6-review when all twelve classic
templates are formally reviewed." That formal review is complete (see the appendix): all thirteen
classic templates are byte-symmetric with their Sage twins in field access (A3) and all carry
accurate, terse three-part header comments consistent with the twins and the vocabulary (A6). Per
the base template's Assumption-validation-log dimension, an unchanged `Pending` row for a
now-validated assumption is a Medium finding whose fix is a small `spec.md` edit, not a code
change. **Disposition: both should advance `Pending → Confirmed`.** The two rows already carry the
full Phase-6 evidence prose (the documentation tasks populated it); the remaining edit is the
Current-Status cell and the Outcome closing clause on each of the two rows. Routed to review-fix so
the decision gate stays with the human/review-fix step rather than being pre-applied here.
File: `.context/praxis/specs/starterkit-themes/spec.md` rows A3, A6.

### Low (L)

**L1 — `deviation_tracking.tasks_with_deviations` is stale / under-inclusive.**
`tasks/index.yaml` (line 34) lists `tasks_with_deviations: [skt-3-3, skt-4-1]`, but the following
tasks all carry non-empty `deviations` arrays: skt-1-3, skt-2-2, skt-5-1, skt-5-2, and skt-6-1
(eight deviations). `current_count: 0` is itself defensible — every recorded deviation across the
spec is `budget_counted: false` (pre-approved design/infrastructure or forced-follow-on), so no
deviation consumed the budget — but the `tasks_with_deviations` list reads as an audit index of
"which tasks deviated" and silently omits five such tasks, including the eight-deviation skt-6-1.
Fix: either list every task with a non-empty `deviations` array, or rename the field / add a
comment clarifying it tracks only budget-counted deviations. Low because it does not affect any
deliverable and the per-task `deviations` arrays remain the authoritative record.
File: `.context/praxis/specs/starterkit-themes/tasks/index.yaml:34`.

**L2 — AVL A1 evidence cell mislabels the free-suite count.** `spec.md` row A1's Validation-Method
cell states "Sage PHPUnit suites (no new failures: 514 assertions free, 1342 assertions premium)".
The mechanical result (skt-6-1 evaluator) is 514 **tests** / 1604 **assertions** for the free
suite (and 257 tests / 1342 assertions for premium). "514 assertions free" conflates the free
test-count with an assertion-count. Trivial, but the spec is the contract and the number is wrong;
correct to "514 tests / 1604 assertions free, 257 tests / 1342 assertions premium" when the A3/A6
edit (M1) is made, since it lands in the same table.
File: `.context/praxis/specs/starterkit-themes/spec.md` row A1.

### Process Observations

#### Common Friction Points

- **Manual `_sek_data` smoke-test envelope shape cost a debug cycle repeatedly.** Reconstructing
  the stored-meta payload by hand for a `wp eval`-based smoke test bit generators twice in skt-6-2
  alone: (1) `update_post_meta` with a raw PHP array is auto-serialized, but the plugin reads it
  with `json_decode(...)` — the value must be `wp_json_encode`d first; (2) the per-section record
  needs the full `{id, handle, templatePath, values}` envelope, not `{handle, values}` — omitting
  `templatePath` yields three "Template 'missing' not found" errors because `render.php` reads
  `templatePath` directly off the record with no handle→config lookup. The skt-6-2 generator
  flagged both and asked for a shared classic-theme testing note; skt-6-3/6-4/6-5 inherited the
  knowledge informally via handoff-runtime-read rather than via a codified note.
- **Build-optional CSS rebuild is not an explicit checklist item.** The skt-6-2 iter-1 failure root
  cause was simply "template authored, `npm run build:css` never run in the same pass" — a one-line
  miss under attention pressure that the evaluator then had to catch. Every subsequent section task
  had to remember to rebuild + commit `public/css/app.css`.
- **`lessons/index.yaml` exceeds a single Read's token cap** (75+ lessons, 26k+ tokens); the
  skt-6-1 generator needed a blind second `offset=` Read to reach the two prescribed weight-5
  lessons past the truncation point. A recurring, cross-spec friction.

#### Effective Patterns

- **Runtime-read of the live source-of-truth over handoff prose.** Every section generator read the
  current on-disk Sage `.blade.php` twin AND the relevant React field component
  (`RepeaterField.tsx`, `GalleryField.tsx`, `RangeField.tsx`, `SectionsField.tsx`, etc.) directly,
  rather than trusting a predecessor handoff's quoted excerpts — explicitly because skt-5-3's iter-2
  had already demonstrated a file drifting after its iter-1 handoff was written. This is
  `handoff-runtime-read` + `cross-source-schema-parity` applied exactly as intended, and it is why
  the parity audit came back clean.
- **Escaping-decision parity as a sub-discipline.** Generators mirrored Blade's exact escaping
  composition per field even where it looked redundant (e.g. `{{ esc_url($x) }}`'s double-escape
  reproduced as `esc_html(esc_url($x))`), resisting the instinct to "fix" a port — precisely the
  divergence `cross-source-schema-parity` exists to prevent.
- **The conditional TS/php-test gate rode in the evaluator, not the base validations array**, so a
  PHP/theme-only run did not spuriously invoke TS checks while still fully gating any TS-touching
  in-scope fix. Every evaluator independently confirmed via `git status --porcelain` that no plugin
  `.php` and no `.ts`/`.tsx` was touched before skipping the gate.

#### Prompt Improvement Recommendations

1. **Codify a shared classic-theme manual-smoke-test note** (the `wp_json_encode` requirement +
   the full `{id, handle, templatePath, values}` section-instance envelope). Both gotchas are the
   same category — plugin-API surface that `sek()->getData()` / the editor UI abstract away but a
   raw `wp eval` smoke test must reconstruct — and each cost one debug cycle. Supported by the
   skt-6-2 iter-1 and iter-2 process reflections, which both explicitly requested it. Target:
   a static-context file referenced by the Phase 6 / Phase 7 section-task generator prompts
   (Phase 7's importer will hit the same envelope shape).
2. **Add "rebuild + commit the compiled CSS" as an explicit checklist item** to any
   build-optional-theme section task prompt, rather than relying on the generator to infer it from
   the architecture. Supported by the skt-6-2 iter-1 failure and its process reflection's second
   suggestion.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

- **skt-6-1** prescribed four lessons; all four are evidenced in the deliverable:
  - `section-callsites-must-mirror-reconciliations-recursive-descent` (w5) — the `inc/render.php`
    loop recurses by discriminator and mirrors the Sage reference walker; the header comment
    reasons explicitly about mirroring the reference (not "improving" it with deeper recursion).
    **Genuinely applied.**
  - `discovery-first-scope-expansion-vs-phase-boundary-deferral` (w3) — the phase was set up to fix
    latent preview bugs in-scope as deviations; in the event **zero** plugin bugs surfaced, so the
    lesson applied in the vacuous-but-correct sense (nothing to fix, nothing deferred). The
    recorded infra deviations (glob extension, gitignore negation) follow the in-scope-fix pattern.
  - `bundle-rebuild-precondition-for-typescript-regressions` (w5) — no plugin TS touched, so the
    plugin-bundle form was N/A; but the lesson's **theme-bundle extension** (lpl-4-1 sub-clause)
    governed the theme's own Tailwind pipeline. skt-6-2's stale-CSS failure and its freshness
    signals (mtime + served-byte-identity) are that sub-clause exercised. **Applied in the
    theme-asset form.**
  - `live-user-reproductions-belong-to-agent-browser-not-playwright` (w4) — every browser check ran
    via agent-browser; no Playwright spec was authored inside any Phase 6 task. **Applied.**
- **skt-6-2 … skt-6-5** each prescribed `cross-source-schema-parity` (w5). The parity table is
  present in every generator handoff and the independent audit confirms the classic field access
  matches the Sage twins + React components byte-for-byte. **Applied, and demonstrably effective —
  the discipline is exactly why the audit found zero divergences.**
- **Self-reported vs prescribed delta (noted, not a finding):** the progress-index
  `lessons_applied` arrays for skt-6-2 … skt-6-5 list more lessons than the prescribed
  `[cross-source-schema-parity]` (they add `handoff-runtime-read`, `bundle-rebuild-…`,
  `discovery-first-…`, `test-failures-never-out-of-scope`, `live-user-reproductions-…`,
  `schema-generation-invariant`). This is over-application, not contradiction — each extra lesson
  genuinely governed part of the work (runtime-reading twins, the CSS rebuild, the iter-1 failure
  discipline). No code contradicts any claimed lesson; no prescribed lesson is unmentioned.
- **skt-6-review's own `lessons` array is empty** — as the prompt notes, no alignment finding is
  invented for the review task itself.

### Suggested Actions

- **No new lessons recommended.** The phase surfaced two process-friction candidates (the manual
  `_sek_data` envelope shape; the build-optional CSS-rebuild checklist item), but both are
  narrow-scope prompt/static-context improvements (Section 1 → Prompt Improvement Recommendations),
  not cross-spec patterns warranting a lesson. The escaping-decision-parity sub-pattern the skt-6-2
  generator flagged is already correctly framed as living *inside* `cross-source-schema-parity`; if
  a future lessons-compaction pass touches that lesson, adding a one-line "mirror escaping exactly,
  even where it looks redundant" sub-note would be reasonable, but it does not warrant a standalone
  lesson now.
- **No weight adjustments.** `cross-source-schema-parity` (w5) and
  `section-callsites-must-mirror-reconciliations-recursive-descent` (w5) both proved load-bearing
  again this phase and are already at ceiling weight. `bundle-rebuild-precondition-…` (w5) gained a
  clean second theme-side application (after lpl-4-1) — already at ceiling.
- **No deprecations or merges.** All prescribed lessons were prescribed and applied appropriately.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **skt-6-1** (the scaffold + live crucible). Prompt effectiveness: high. The task author front-
  loaded the plugin-side classic-branch API surface into a dedicated static-context file
  (`generator/phase-3-preview-contract.md`) capturing the exact seams verbatim (the literal-
  `'classic'`-only render-mode normalisation, the `($__file,$data,$sekAttr)`-only include scope,
  the CRITICAL "`_sek_data` is NOT `view()->share`d in classic full-page render, so `page.php` must
  call `sek()->getData()` itself" difference, the `</body>` injection anchor, the five-part gate).
  This is high-signal, easy-to-get-wrong material that the prompt correctly externalised rather than
  restating inline. The `spec-assumption-verification` catch (the plan named a `sek_url` helper that
  does not exist in `fieldwork`; the prompt instructed the generator NOT to invent it) prevented a
  fabricated helper. Validations `[php-test, lint-config, browser]` were correct and complete, with
  the conditional TS gate designed to ride in the evaluator. Result: passed first iteration.
- **skt-6-2 … skt-6-5** (the section clusters). Prompt effectiveness: high but with one avoidable
  friction. The parity-source instruction ("runtime-read the Sage Blade block as canonical, verify
  against the React field component") produced clean, auditable parity tables and byte-symmetric
  output. The one gap — the manual `_sek_data` smoke-test envelope shape — was known after skt-6-2
  iter-1 but never codified into a static-context note, so the knowledge propagated informally.
  skt-6-2's single retry (failure_count 1) was a stale-CSS catch, not a design defect; the
  validations `[lint-config, browser]` + conditional gate correctly caught it and correctly skipped
  php-test/TS for the pure-template clusters.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| skt-6-1 | templates/base/standard-pipeline.yaml (generator `general.md`, evaluator `prompt.md`, documentation `deviation.md`) | ~11 (dedicated `phase-3-preview-contract.md` static context; conditional TS gate in evaluator; four prescribed lessons embedded; phase-5-review fix items folded in) | None structural — deviation.md fit the most deviation-prone task well |
| skt-6-2 | templates/base/standard-pipeline.yaml (generator `general.md`) | present (parity static-context + conditional gate) | None |
| skt-6-3 | templates/base/standard-pipeline.yaml (generator `general.md`) | present | None |
| skt-6-4 | templates/base/standard-pipeline.yaml (generator `general.md`) | present | None |
| skt-6-5 | templates/base/standard-pipeline.yaml (generator `general.md`) | present | None |

### Pattern Observations

- **Customisation candidates**: None rising to a template change. The conditional-TS-gate-in-the-
  evaluator pattern recurred across all five tasks and worked correctly every time — it is already
  the right shape and does not need to be pulled into the base validations array (doing so would
  reintroduce the spurious-TS-check problem the customisation exists to avoid).
- **Context removal candidates**: None. The `phase-3-preview-contract.md` static context was
  load-bearing for skt-6-1 and the parity-source instruction was load-bearing for every section
  task; no context file appears unused across 2+ tasks.
- **Optional step candidates**: None skipped across 2+ tasks.
- **Handoff format candidates**: The parity-table handoff format (`Section | Field | Sage Blade
  line | React component verified | Confirmed shape | PHP access`) worked as designed and made the
  parity audit mechanical — a format to **preserve and reuse**, not revise. The one handoff-content
  gap is the missing shared classic-theme testing note (see below).

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/generator/general.md` § the static-context / predecessor-reads guidance
  — OR a new `starterkit-themes`-local static-context file referenced by the Phase 6/7 section-task
  generator prompts.
- **Change**: Add a short "classic-theme manual `_sek_data` smoke-test" note stating (a) the value
  must be `wp_json_encode`d before `update_post_meta` (the plugin reads it with `json_decode`), and
  (b) each section record needs the full `{id, handle, templatePath, values}` envelope because
  `render.php` reads `templatePath` directly with no handle→config lookup.
- **Evidence**: skt-6-2 iter-1 hit the JSON-encoding gotcha; skt-6-2 iter-2 hit the envelope-shape
  gotcha; both process reflections explicitly requested the note; skt-6-3/6-4/6-5 absorbed it only
  informally via handoff-runtime-read. Phase 7's importer will reconstruct the same envelope.
- **Rationale**: Removes a recurring one-debug-cycle friction that is invisible from the plugin's
  public API surface.

**Recommendation 2** (priority: low)
- **Template**: the build-optional-theme section-task prompt (the Phase 6 section-cluster task
  brief) § the deliverable checklist.
- **Change**: Add an explicit "rebuild (`npm run build:css`) and commit `public/css/app.css` in the
  same pass as any new template" checklist line.
- **Evidence**: skt-6-2 iter-1 failed solely because the CSS rebuild step was omitted; the process
  reflection recommended making it an explicit prompt-level item rather than relying on the
  evaluator to catch it each time.
- **Rationale**: A one-line prompt checklist is cheaper than a per-task evaluator round-trip.

---

## Phase 6-Specific Analyses

### Twelve-Section Cross-Engine Parity + Assumption-Closure Table

Rows are the twelve sections plus the embed-only `cta`. Columns: **PHP** = classic
`blocks/<handle>.php` present; **Cmt** = three-part header comment present + accurate; **sekAttr**
= `<?= $sekAttr ?>` on the root element; **Parity** = cross-source field-access parity vs the Sage
twin (byte-symmetric access, per the independent audit this review); **Renders** = renders vs the
Sage twin + the pinned `.astro` (per the task evaluators' agent-browser A/B checks).

| # | Section | PHP | Cmt | sekAttr | Parity vs Sage twin | Renders (vs Sage + .astro) |
|---|---------|-----|-----|---------|---------------------|----------------------------|
| 1 | hero | ✓ | ✓ | ✓ (`hero.php:40`) | MATCH | ✓ (skt-6-2 A/B, computed-style + screenshot) |
| 2 | feature-highlights | ✓ | ✓ | ✓ (`:21`) | MATCH (features repeater flat) | ✓ (skt-6-2, `lg:grid-cols-3` = 3 equal cols) |
| 3 | showreel | ✓ | ✓ | ✓ (`:33`) | MATCH (gallery `array_slice 0,4`; `wp_oembed_get` fallback) | ✓ (skt-6-2) |
| 4 | testimonial | ✓ | ✓ | ✓ (`:26`) | MATCH (`rating` single-range scalar, clamped 0-5) | ✓ (skt-6-3 A/B) |
| 5 | team | ✓ | ✓ | ✓ (`:37`) | MATCH (`$member['values'][…]` children) | ✓ (skt-6-3) |
| 6 | pricing | ✓ | ✓ | ✓ (`:53`) | MATCH (plans repeater; `popular` strict-check identical) | ✓ (skt-6-3) |
| 7 | job-listing | ✓ | ✓ | ✓ (`:68`) | MATCH (`salaryBand` split on `,`) | ✓ (skt-6-4) |
| 8 | event | ✓ | ✓ | ✓ (`:84`) | MATCH (`eventRun` as `"start,end"` string) | ✓ (skt-6-4 A/B, text-extraction diff byte-identical) |
| 9 | faq | ✓ | ✓ | ✓ (`:32`) | MATCH (`$data['detailTabs']['<tab>'][…]` tabs) | ✓ (skt-6-4) |
| 10 | related-articles | ✓ | ✓ | ✓ (`:47`) | MATCH (post-object/taxonomy/user/menu — 4 relational) | ✓ (skt-6-5 A/B) |
| 11 | find-us | ✓ | ✓ | ✓ (`:44`) | MATCH (`sek_static_map`, zero Maps JS/key) | ✓ (skt-6-5, static card `51.4545,-2.5879`) |
| 12 | callout | ✓ | ✓ | ✓ (`:69`) | MATCH (`embeddedCta[0]['values'][…]`, 3 fields, no global-section) | ✓ (skt-6-5, embed-target reachable) |
| – | cta | ✓ | ✓ | ✓ (`:24`) | MATCH (flat `$data[…]`) | ✓ (skt-6-5, embedded copy renders) |

**Verdict: 13/13 pairs byte-symmetric in field access, all carrying `<?= $sekAttr ?>` on the root
and an accurate three-part header comment, all rendering at parity with their Sage twins.** The
independent audit found zero divergent keys and zero divergent nesting levels. Each section task
(skt-6-2 … skt-6-5) embedded the prescribed candidate/decision/reason parity table with React-
component source verification cited per loop/tab shape.

### Assumption-Closure Disposition (A1 / A2 / A3 / A4 / A5 / A6 / A8)

- **A1** (render-mode filter flips preview to classic live without regressing Sage) —
  **CONFIRMED** (already flipped in spec.md by the doc tasks; this review corroborates). Live
  evidence: `wp eval` render-mode returns `classic`; full-page HTTP 200; preview-iframe both
  injectors fired; **and** both Sage PHPUnit suites green (free 514 tests/1604 assertions, premium
  257 tests/1342 assertions — no new failures). Both halves hold.
- **A2** (five-part `realpath`-under-base gate is sufficient traversal hardening) — **CONFIRMED**
  (already flipped). Live evidence: three traversal vectors (`blocks/../../../wp-config`,
  `../evil.php`, `blocks/evil.txt`) all rejected → `NULL`; legitimate `isAllowedPath('blocks.hero')`
  → `true`. The gate discriminates rather than rejecting everything. The gate source
  (`SectionRenderer::resolveTemplateFile`) was unchanged this phase and the classic loop reuses it.
- **A3** (two themes stay in parity via parallel hand-authoring) — **certified CONFIRMED by this
  review; spec.md still reads Pending (finding M1).** The twelve-section table above shows all
  thirteen classic templates render at parity with their Sage twins, field access byte-symmetric.
  Zero counterexamples. The `Pending → Confirmed` edit is M1.
- **A4** (static map render, no JS Maps key) — **CONFIRMED** (Phase 5; reinforced classic-side).
  Independent grep this review: the only `googleapis` hits in the classic tree are the Google
  **Fonts** preconnect/import in `header.php` and a comment in `find-us.php` literally stating "no
  `maps.googleapis.com` fetch". Zero `google.maps`, zero `AIza…` key. Reinforcing evidence on an
  already-Confirmed row.
- **A5** (shipped pre-compiled assets make the theme build-optional) — **CONFIRMED** (already
  flipped). The three assets are git-tracked (not `.gitignore`-excluded); the skt-6-1 browser check
  rendered from committed output with no build step run during evaluation (curl 200 on all three
  asset URLs). Note: this is distinct from the per-section **CSS rebuild** discipline — A5 is about
  the theme shipping *runnable* assets, which holds; new templates introducing new Tailwind classes
  still require a rebuild-and-commit, which is the skt-6-2 iter-1 lesson, not an A5 counterexample.
- **A6** (terse header comments stay accurate without a checker) — **certified CONFIRMED by this
  review; spec.md still reads Pending (finding M1).** All thirteen classic templates carry accurate
  three-part header comments; the independent audit confirmed no comment drifts from a documented
  field key or nesting path (wording differs only in idiom-appropriate references —
  `render.php`/`*.php` vs `ksSections`/`*.blade.php`). Zero counterexamples. The `Pending →
  Confirmed` edit is M1.
- **A8** (block 12 holds with `global-section` removed) — **CONFIRMED** (Phase 5; reinforced
  classic-side). Independent check this review: `callout.yaml` declares exactly three fields —
  `embeddedCta` (`type: sections`), `newsletterForm` (`type: shortcode`), `primaryLink`
  (`type: link`) — with no `global-section` field (grep hits are doc-prose exclusion mentions
  only). The embed-target reachability was authored correctly from the start (skt-6-5), avoiding
  the Sage kit's iter-1 `cta-1`→`cta` defect entirely.

No assumption remains `Pending` on the evidence; only the two-cell spec.md edit (M1) is
outstanding to make A3/A6's recorded status match their certified state.

### Coordination-Note Sweep Disposition

`rg 'COORDINATION-NOTE \(open\)'` across the spec's progress + tasks surfaced four genuinely-open
notes (the Phase 6 sessions 29/31/32 "no open notes" sweeps were scoped to Phase 6 sessions only
and did not reach the Phase 3/5 notes below):

- **session-012 (skt-3-3 → skt-6-1, `page.php` must emit `wp_footer()` before literal `</body>`)**
  — **(a) RESOLVED-IN-PHASE.** skt-6-1 split the envelope header/footer (recorded deviation);
  `footer.php` emits `wp_footer()` then the literal `</body>` (with an inline no-reformat warning),
  and the skt-6-1 evaluator live-confirmed exactly one `</body>` with both preview injectors fired.
  **Token flipped to `(closed: phase-6-review)` in `session-012.md` as part of this review.**
- **session-021 (skt-5-2, `src/hooks/useSvgSprite.tsx` — icon-picker sprite fetch 404s plugin-wide
  from admin edit screens; pre-existing, systemic plugin-TS bug)** — **(c) RE-CARRY.** Targets the
  plugin's TypeScript, which Phase 6 correctly did not touch (zero plugin edits). Legitimately still
  deferred; belongs to a future plugin/preview or icon-picker task, not this phase's boundary.
- **session-021 (skt-5-2, icon-picker option-list barely overlaps the theme render manifest —
  uncurated names degrade to empty via `icon()`)** — **(c) RE-CARRY.** Same rationale: a TS/picker-
  manifest sync change outside Phase 6's theme-only scope. The graceful-degradation behaviour it
  describes is by-design and confirmed correct in the render (uncurated names render nothing).
- **session-023 (skt-5-4, sage `kitchen-sink.blade.php` `ksSwitch` naive truthy check on stored
  `'true'`/`'false'` string)** — **(c) RE-CARRY.** Targets a fixture file in the `sage` theme,
  which Phase 6 correctly did not touch. Deferred until that file is next edited (the strict-check
  pattern from pricing's `popular` should be applied then).

The three re-carried notes are all legitimately-still-deferred cross-scope findings whose target
surface lies outside Phase 6's theme-only boundary; none is a Phase 6 process gap. They survive to
the full-spec review's sweep.

---

## Recommendation: APPROVE

Phase 6 is the cleanest possible outcome for a live-conformance crucible: the Phase 3 preview
refactor met a real non-Blade theme and surfaced **zero** latent preview bugs, requiring **zero**
plugin edits and **zero** sibling-theme edits. The independent cross-engine parity audit of all
thirteen template pairs is fully byte-symmetric; the render loop mirrors its reference walker
exactly; the five-part traversal gate is reused (not re-implemented) and rejects live attack
vectors; `<?= $sekAttr ?>` is on every root; `lint:config` (re-run this review) validates all
thirteen classic section YAMLs and the classic post-type config; all browser conformance ran via
agent-browser, not Playwright. Five of the seven in-scope assumptions (A1, A2, A4, A5, A8) are
Confirmed with live evidence, and this review certifies the remaining two (A3, A6) as Confirmed on
the parity table.

There are no Critical or High findings. The three findings are: one Medium that is purely the
assumption-log closure this review is the designated trigger for (M1: flip A3/A6 `Pending →
Confirmed` in spec.md), and two Low bookkeeping nits (L1 stale `tasks_with_deviations` index; L2 an
AVL evidence-cell count mislabel). None blocks the deliverable; all three are two-to-three-line
edits to tracking files that route cleanly to a review-fix pass.

**APPROVE.** Recommend a light review-fix to land M1 (the A3/A6 status flip — the spec-contract
closure this gate exists to certify), L1, and L2, all in `spec.md` / `tasks/index.yaml`. The one
resolved-in-phase coordination note has already been closed in this review; the three re-carried
notes are correctly still-deferred and out of Phase 6's boundary. The next spec-designated trigger
is the full-spec review at close (`skt-review-full`), which depends on this review.
