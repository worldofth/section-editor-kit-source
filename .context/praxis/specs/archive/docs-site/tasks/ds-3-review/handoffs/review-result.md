# Code Review: docs-site - Phase 3: Field-types reference generator

## Summary

Phase 3 delivered the engineering spine of the docs-site spec: a build-time generator that derives the field-types reference from the committed `section.schema.json` instead of hand-maintaining it, plus the mechanism proof that a hand-authored Starlight page can include a generated fragment beneath its own prose.

- **ds-3-1** (opus, 4hr, riskiest machinery) — a pure `generate.mjs` module (schema read, base-property derivation, `oneOf`-arm walk, fragment render/write) guarded by a Node main-module check; a thin `integration.mjs` wrapping it on Astro's `astro:config:setup` hook; a `check-field-reference.mjs` freshness guard (exit 0/1/2); `generate.test.ts` (16 vitest cases); the emitted `_generated/*.mdx` tree (43 fragments, one per field type); and an additive `astro.config.mjs` integration wiring. Passed on iteration 2 after the evaluator caught 6 TS7053 implicit-`any` errors that vitest (no type-check) had hidden; iter-2 fixed them at source via JSDoc and stood up a first-class `type-check` script in the isolated package.
- **ds-3-2** (sonnet, 2hr) — the include-mechanism spike: resolved the include shape to a plain ESM **component import** of the `.mdx` fragment (content-collection reference was architecturally unavailable, the fragments living outside the `docs` collection glob), built one worked `select` page rendering hand prose + the *included* generated table, and authored a reusable include recipe on the page. Passed on iteration 1.

I re-ran the full generator pipeline independently at review time (idempotence, freshness tripwire, inventory-independent completeness, include render, tier-mechanics sweep, installed-source hook verification). Everything the phase claims holds. The phase is clean: two Low findings only, both deferrable.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `docs-site/src/lib/field-reference/generate.mjs` | NEW (~300 lines) | PASS — pure module, `oneOf`-keyed, schema-name base-prop subtraction, deterministic |
| `docs-site/src/lib/field-reference/integration.mjs` | NEW (~25 lines) | PASS — thin, delegates to pure module, real `astro:config:setup` hook |
| `docs-site/scripts/check-field-reference.mjs` | NEW | PASS — freshness guard, exit 0/1/2, scoped to docs output vs committed schema |
| `docs-site/src/lib/field-reference/generate.test.ts` | NEW | PASS — 16 tests, three prescribed cases + real-schema completeness |
| `docs-site/src/lib/field-reference/_generated/*.mdx` | NEW (43 files) | PASS — one per arm, do-not-edit header on all, outside routed content |
| `docs-site/astro.config.mjs` | +2 lines | PASS — additive; `starlight(...)` title/customCss/sidebar untouched |
| `docs-site/package.json` | +2 scripts (+2 devDeps iter-2) | PASS — `generate:` + `check:` scripts; `@astrojs/check`+`typescript`+`type-check` |
| `docs-site/package-lock.json` | lockfile (iter-2) | PASS — self-contained to docs-site; root untouched |
| `docs-site/src/content/docs/reference/field-types/select.mdx` | NEW | PASS — worked page: prose + included fragment + recipe; unlinked, note recorded |

## Validation Results

Phase 3's deliverable is the isolated `docs-site/` package; the root suites do not traverse into it. Per the phase's two gates:

| Check | Status | Notes |
|-------|--------|-------|
| docs-test (`cd docs-site && npm test`) | PASS | 16/16 vitest across 2 files (re-run green; evaluator iter-2 evidence corroborated) |
| docs-build (`cd docs-site && npm run build`) | PASS | exit 0, 35 pages, integration logged `emitted 43 field-type fragment(s)`; the `[WARN] [@astrojs/sitemap] … requires the site` line is expected, not a failure |
| Type-check (root) | N/A | root `tsc` does not cover `docs-site/`; docs-site's own `npm run type-check` (`astro check`) = 0 errors/0 warnings/0 hints (11 files) at phase exit |
| Lint (root) | N/A | root suites do not cover the isolated package; not in either task's validations |
| Tests (root) | N/A | covered by docs-test above |
| Build (root) | N/A | covered by docs-build above |

## What's Good

- **The generator parses the right shape.** It keys on `schema.definitions.SectionConfigField.oneOf` (not `anyOf`), resolves bare-`$ref` arms (the `tab`/TabFieldConfig arm) before reading `type.const`, and subtracts base properties by **schema property names**. The base set is derived by a frequency threshold rather than hardcoded — I ran `deriveBaseProperties` against the live schema and it returns exactly the prescribed eight (`adornment, description, handle, label, showWhen, triggersPreviewRefresh, type, validation`). The plan's `COMMON_OPTION_HANDLES` trap was correctly refused. A leak sweep across all 43 fragment tables for rows named after any base prop returned zero hits.
- **Non-`options` inline config is captured by walking, not by following `options.$ref` alone.** `collectRows` expands a `*FieldOptions` `$ref` into rows AND emits every other remaining prop (`children.sections`/`multiple`, `tabs.fields`, `repeater.fields`, `hidden.value`, `shortcode.placeholder`) as its own row, merged and sorted for determinism. Union types render with ` or `, pipes are escaped — tables never break.
- **Completeness is real, not asserted.** My inventory-independent `jq` enumeration (resolving the bare-`$ref` arm) yields 43 distinct types; the emitted fragment set is set-equal (empty symmetric difference in both directions). The `null`→`tab` correction (a `jq -r` artefact that the static context had baked in as a phantom field type) was caught by the generator's re-enumeration — exactly what the `enumerate-then-reconcile` lesson exists to catch.
- **Idempotence and freshness are mechanically sound.** Re-running the generator leaves the committed tree byte-identical (git-diff sha unchanged). The freshness check fires exit 1 with a re-run message on a perturbed fragment, is side-effect-free (the perturbation persisted; nothing auto-regenerated), and returns to exit 0 on restore; exit 2 is reserved for generation failure in a `catch`.
- **The freshness boundary is correct.** `check-field-reference.mjs` guards the docs generator's own output against the committed `section.schema.json`; it does not re-run or re-verify upstream `generate:schema`. Ownership is clean.
- **The include mechanism genuinely renders.** The built `select` page HTML carries both the hand-authored intro prose and the included table (all four rows: `display`/`multiple`/`options`/`searchable`); the fragment's do-not-edit JSX comment does NOT leak into the render — proving component include, not paste. The recipe names the exact relative-import convention, binding-name convention, and render shape, transferable to the other 42 types.
- **The integration is thin and additive on a real hook.** `astro:config:setup` exists in the installed `astro@7.3.2` source with the `addWatchFile`/`logger` signature the integration uses; `@astrojs/mdx@8.0.1` is confirmed present (auto-injected by `@astrojs/starlight@0.42.0`), so the `.mdx` component-import is a live mechanism, not a memory-derived guess.
- **Premium is a bare tier label.** The tier-mechanics sweep returned only defensive *anti-leak guidance* prose (in `Premium.astro`/`PremiumAside.astro` from Phase 2, and the select page's recipe warning authors NOT to restate tiering from build flags/`global.yaml`/licensing) — no actual tier mechanics leaked into any fragment or the worked page.
- **`test-failures-never-out-of-scope` applied twice, correctly.** ds-3-1 iter-2 didn't just paper over the hidden type-check surface — it fixed at source AND stood up the missing gate so the surface can never be out-of-band again. ds-3-2 fixed a build-breaking self-quoting-comment collision at source rather than declaring it a spike hazard.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. The phase's riskiest surfaces (parse-and-emit correctness, idempotence, the include mechanism) were reality-tested and hold; the one blocking defect (hidden type-check red) was caught by the evaluator and remediated in-phase before the phase closed.

### Medium (M)

None.

### Low (L)

**L1 — Base-property set is derived by a frequency heuristic, not the explicit named contract; latent edge-case risk.** `deriveBaseProperties` (generate.mjs:85) computes the base set as "properties present in ≥90% of arms" plus a force-added `type`. Today this returns exactly the prescribed eight schema property names (verified), and self-adjusting-if-the-base-grows is a genuine robustness upside. But it is a heuristic standing in for an explicit contract, with two latent failure modes the freshness check cannot catch (freshness only proves the output is consistent with the generator, not that the generator's subtraction matches intent): (a) a genuine config option that ever appears in ≥90% of arms would be wrongly subtracted from every options table; (b) a real base property added to <90% of arms would leak into option tables. Neither can occur against today's schema. Recommendation: keep the heuristic but pin it with a test that asserts the derived set equals the explicit expected set (`{adornment, description, handle, label, showWhen, triggersPreviewRefresh, type, validation}`), so an upstream schema change that shifts the frequency profile fails a unit test loudly rather than silently mis-subtracting. Deferrable — no current defect.

**L2 — Accumulating unlinked-but-routable demo pages is a small consistency-sweep debt for ds-9-1.** `select.mdx` is built as a routable page at `/reference/field-types/select/` but is deliberately not wired into the sidebar (mirroring ds-2-2's `premium-badge-demo.mdx`). The decision is coherent, recorded in the handoff, and carries an in-page `:::note[Mechanism proof — unlinked page]` callout naming its deferred fate — so a reader landing via search is not confused. This is correct for the spike, but the spec now has two intentionally-unlinked reference pages whose disposition (promote / relocate / delete) is deferred to ds-9-1. No action needed in Phase 3; flagged so the ds-9-1 consistency sweep inherits it explicitly. (This is an observation carried forward, not an open coordination note — none exist; see below.)

### Process Observations

#### Common Friction Points

- **`jq -r` renders JSON `null` as the literal string `"null"`, and bare-`$ref` `oneOf` arms need `$ref` resolution before reading `type.const`.** The ds-3-1 static context (`schema-input-notes.md`) had baked in a phantom `null` field type precisely because it was authored with a naive `jq -r '.properties.type.const'` that printed `null` for the bare-`$ref` `tab` arm. The generator re-enumeration caught it (both process reflections and the completeness table document it). This is a schema-extraction-tooling gap, not a one-off — routed to Section 3.
- **Untracked committed-artefact tree checksums are path-basis-sensitive.** The ds-3-1 evaluator lost a cycle to `sha256sum` embedding the filename in the digest (repo-root vs in-`docs-site` cwd produced different digests for byte-identical content), and another to ANSI color codes from `ls` polluting a `comm` set. Both are Phase-T-overlay ergonomics — routed to Section 3.
- **MDX JSX-comment blocks self-terminate when they quote their own delimiter.** ds-3-2's first recipe attempt (a `{/* … */}` comment describing the `{/* … */}` delimiter) closed early at the embedded `*/` and broke the build. Fixed by authoring the recipe as visible prose + fenced code — which is also the better artefact. Routed to Section 3.

#### Effective Patterns

- **Live-schema-is-authoritative-over-static-snapshot** demonstrably paid off: the generator's re-enumeration corrected two false static-context claims (`null`-as-a-type, `tab`-not-top-level) rather than propagating them.
- **Verify-against-installed-source** was applied cleanly by both tasks with no WebFetch round-trip — ds-3-1 read the Astro hook signature straight from `integrations.d.ts`; ds-3-2 found the MDX auto-inject in Starlight's `dist/index.js` in a single grep.
- **The evaluator's Phase-T + Phase-2b discipline earned its keep.** vitest's silent type-blindness was surfaced only because the type-check was exercised as a first-class gate; the include-render check (read built HTML, confirm included-not-copied) is a distinct failure mode a green build alone would not surface.

#### Prompt Improvement Recommendations

See Section 3 Specific Recommendations 1–3 (schema-extraction `jq`-null guidance; Phase-T untracked-tree checksum ergonomics; MDX self-quoting-comment guidance). Each cites the reflections above.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**ds-3-1 — prescribed: `schema-generation-invariant`, `enumerate-then-reconcile-for-completeness-contracts`.**

- *`schema-generation-invariant`* — **Prescribed → self-reported → code-confirmed.** The session and handoff claim a script-emitted committed tree, do-not-edit headers, deterministic output (sorted keys/rows, no timestamps), and idempotence-as-proof. Code evidence confirms: I re-ran the generator and the git-diff sha was unchanged; all 43 fragments carry the header; the freshness check is the enforcement teeth (exit 1 on drift). Genuinely applied, effective.
- *`enumerate-then-reconcile-for-completeness-contracts`* — **Prescribed → self-reported → code-confirmed.** The handoff enumerates arms two independent ways (runtime `oneOf` + `ALL_KNOWN_FIELD_TYPES`) and dispositions all 43 (33 options-bearing / 10 header-only / 0 exclusions), with the explicit `tab`-vs-`tabs` reconciliation. My independent `jq` enumeration reproduced set-equality (43=43, empty symmetric difference). The lesson directly caused the `null`→`tab` catch. Effective.
- Non-prescribed universals also genuinely applied: `verify-framework-specifics-against-installed-source` (Astro hook), `test-failures-never-out-of-scope` (iter-2, load-bearing), `astro-underscore-prefix-excludes-pages-routing` (placement), `spec-assumption-verification` (A1 + the two static-context corrections).

**ds-3-2 — prescribed: none.** Load-bearing universals verified in handoff and code:

- *`verify-framework-specifics-against-installed-source`* — the include mechanism was resolved by reading `@astrojs/starlight/dist/index.js` (the `@astrojs/mdx` not-already-present check) and `@astrojs/mdx/package.json` (v8.0.1), confirmed by a green render build. I re-confirmed the versions and the auto-inject. Applied.
- *`cross-category-schema-parity-via-predecessor-read`* — the worked page's import path (`../../../../lib/field-reference/_generated/select.mdx`) matches ds-3-1's **actual** emitted path/extension/shape, read from the latest-iteration handoff (`generator-result-2.md`) and the live fragment, not the plan's prediction. Applied; this is the dependency contract the phase's risk brief flagged, and it held.

No discrepancies: nothing claimed-but-contradicted, no prescribed lesson unmentioned, no non-prescribed lesson violated.

### Suggested Actions

- **No new lessons required, and no weight changes.** The three candidate patterns the review prompt floated resolve as follows:
  - *schema-`oneOf`-parse-plus-base-prop-subtraction discipline* — this is genuinely valuable but it is a **template/prompt** concern (the input contract already lives in the task-creation brief and static context), not a cross-spec behavioural lesson; capturing it as a lesson would duplicate the prompt guidance. No lesson.
  - *freshness-check-guards-docs-output-not-upstream-schema boundary* — correctly scoped this phase and is worth **preserving in prose**, but it is spec-specific (docs generator vs schema generator ownership) rather than a portable pattern; it does not clear the "will it recur across specs" bar. No lesson.
  - *include-render-not-just-build verification shape* — a real reusable evaluator discipline, but it belongs in the **evaluator template catalogue** (Phase 2b), not the lessons corpus — routed to Section 3. No lesson.
- The existing `schema-generation-invariant` and `enumerate-then-reconcile-for-completeness-contracts` prescriptions were correctly targeted and demonstrably prevented mistakes; keep both at current weight.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ds-3-1** — **Prompt effectiveness: high.** The task-creation brief anticipated the phase's three sharpest risks (base-property subtraction correctness, completeness-under-schema-growth, the Astro hook) and armed the prompt against each; the generator followed faithfully and the one deviation (`null`→`tab`) was a *correction the prompt's own "live schema is authoritative" instruction demanded*. **Prompt issues:** one — the static context `schema-input-notes.md` was itself authored with the naive `jq -r` that produced the phantom `null` type, so the prompt shipped a latent error the generator had to catch (it did). **Template usage:** `generator/general.md` adapted as an ESM-codegen brief, and the evaluator's composition of `evaluator/prompt.md` (Isolated Sub-Package Profile) with the `generative-artefact-pipeline-verification.md` overlay both matched the task shape well. **Validations accuracy:** the `[docs-build, docs-test]` array was correct but *incomplete* — it did not include a type-check token, which is exactly why the 6 TS7053 errors slipped past iter-1's self-check and had to be caught by the evaluator's out-of-band diagnostic. Iter-2 stood up the `type-check` script, so the surface now exists; the catalogue gap is that the validations array had no docs-type-check token to bind it (Recommendation 4).

**ds-3-2** — **Prompt effectiveness: high.** The brief correctly predicted the spike would settle the include mechanism, surfaced the slug/sidebar mismatch as a *recorded decision* (rather than a silent orphan), and required the recipe to be transferable. All landed. **Prompt issues:** none traceable to ambiguity — the one build break (self-quoting comment) was a discovered MDX gotcha, not a prompt defect. **Template usage:** `evaluator/prompt.md` reduced to `docs-build`-only + a Phase-2b include-render check was the right call and is the load-bearing gate for a spike. **Validations accuracy:** `[docs-build]` alone would have permitted a copied-inline table to pass; the Phase-2b render check closed that hole. Correct and complete for the task shape.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ds-3-1 | `templates/base/standard-pipeline.yaml` | 8 | Generator `general.md` adapted as ESM-codegen/Astro-integration/freshness brief; evaluator `prompt.md` **composed** with `generative-artefact-pipeline-verification.md` (Phase T; `INNER_GATE=none`→T2 skipped by contract; T4 adds 43-arm completeness reconciliation); doc uses `deviation.md`; generator+evaluator on opus |
| ds-3-2 | `templates/base/standard-pipeline.yaml` | 7 | Generator `general.md` adapted as MDX/include-spike brief; evaluator `prompt.md` reduced to `docs-build`-only + Phase-2b include-render check, no Phase T; predecessor output runtime-resolved (no frozen static context); doc uses `deviation.md` |

### Pattern Observations

- **Customisation candidates:** both tasks adapted `generator/general.md` to non-React/non-JSX shapes (ESM codegen; MDX/content spike) — a recurring adaptation across this whole spec (Phase 1 and 2 tasks did likewise). This is now a well-established idiom rather than a template gap; no new variant needed, but see Recommendation 4.
- **Context removal candidates:** none — ds-3-1's single static context (`schema-input-notes.md`) was used (and its error caught); ds-3-2 deliberately staged no frozen context (predecessor output resolved at runtime, correct for a dependent task).
- **Optional step candidates:** none — both ran the full generator/evaluator/documentation pipeline; no step was skipped.
- **Handoff format candidates:** none — downstream (ds-3-2) parsed ds-3-1's handoff cleanly and built against the actual emitted path; the latest-iteration read convention worked.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/generator/general.md` § schema-extraction guidance (and any task-creation schema-extraction note that seeds a static-context snapshot)
- **Change**: Add a caveat that `jq -r '.properties.type.const'` renders a missing/JSON-`null` const as the literal string `null`, and that bare-`$ref` `oneOf` arms must be `$ref`-resolved before reading `type.const` (e.g. `jq '… | if has("$ref") then $defs[…] else . end'`). Recommend `to_entries`/ref-vs-const columns for arm enumeration.
- **Evidence**: ds-3-1 — the static context shipped a phantom `null` field type from exactly this `jq -r` artefact; the generator process reflection explicitly recommends this guidance.
- **Rationale**: prevents a schema-derived generator from inheriting a phantom arm at authoring time; the correction cost a completeness-reconciliation cycle.

**Recommendation 2** (priority: medium)
- **Template**: `templates/evaluator/generative-artefact-pipeline-verification.md` § T0/T1 (checksum discipline)
- **Change**: For UNTRACKED committed-artefact deliverables (iteration 1), note that a tree checksum must be computed from a FIXED cwd/path basis across all comparisons (or hash content-only via `sort | xargs cat | sha256sum`), because `sha256sum` embeds the filename in the digest; and prefer `find -printf '%f\n'` over `ls` when building a set for `comm` (aliased `ls` color output injects ANSI escapes → false set differences).
- **Evidence**: ds-3-1 evaluator process reflection — one cycle lost to the path-prefix artefact, one to ANSI-polluted `comm`.
- **Rationale**: both are recurring first-run friction for any untracked-artefact Phase-T verification; a one-line note removes the investigation cost.

**Recommendation 3** (priority: low)
- **Template**: `templates/generator/general.md` § authoring MDX/content deliverables
- **Change**: When a deliverable authors a recipe/comment that *documents* JSX-comment syntax, instruct authoring it as visible prose + fenced code samples, never as a same-syntax `{/* … */}` comment block (the embedded `*/` closes the outer comment early and breaks the MDX build).
- **Evidence**: ds-3-2 — first recipe attempt broke `npm run build` with `mdx-jsx:unexpected-character`; the generator process reflection recommends exactly this.
- **Rationale**: avoids a build-breaking self-quoting collision and yields the better artefact (readable rendered docs over page-source archaeology).

**Recommendation 4** (priority: medium)
- **Template**: `.context/praxis/config/commands.json` (+ the task-creation validations-array guidance that references it)
- **Change**: Register a `docs-type-check` token (`cd docs-site && npm run type-check`, now that ds-3-1 stood up the `astro check` script) so a docs-site TypeScript deliverable can bind type-check as a first-class validation rather than relying on an out-of-band orchestrator diagnostic.
- **Evidence**: ds-3-1 — the `[docs-build, docs-test]` array had no type-check token; vitest does not type-check, so 6 TS7053 errors reached the evaluator as an out-of-band find and forced an iteration. The evaluator process reflection recommends this token.
- **Rationale**: closes the exact gap that caused ds-3-1's only iteration; future docs-site code tasks (ds-6-1, ds-8-1 include pages) can gate type-check by default.

**Catalogue-evolution signal (Phase-T overlay first use).** ds-3-1 is this spec's first use of the `generative-artefact-pipeline-verification.md` overlay composed onto `evaluator/prompt.md`, and the composition worked as intended: T1 proved idempotence, T3 proved the freshness tripwire fires and is side-effect-free, T4's inventory-independent 43-arm reconciliation proved completeness — checks a plain evaluator would not have run. The `INNER_GATE=none → T2-skipped-by-contract` shape was applied correctly and *stated in the prompt* (not an ad-hoc omission), which is the right discipline for a pure recompute-and-diff artefact with no domain gate. The Phase-2b include-render check (ds-3-2, read built HTML + confirm included-not-copied) is a distinct, reusable evaluator pattern worth naming in the evaluator catalogue as the standard gate for "artefact-inclusion" spikes — a green build alone cannot certify a render/include. Recommend capturing it as a named Phase-2b variant.

---

## Phase 3-Specific Analyses

### Appendix A — Generator-Pipeline Verification

Re-run independently at review time (post-commit; `git checkout -- <file>` used to restore the one perturbation, since the deliverable is committed).

- **Idempotence — PASS.** `git diff | sha1sum` = `da39a3ee…` (empty working tree) before; ran `cd docs-site && npm run generate:field-reference` (exit 0, "Wrote 43 field-type fragment(s)"); `git diff | sha1sum` = `da39a3ee…` after — identical. `git status --porcelain` on the `_generated` tree: clean. Zero drift on re-run; deterministic output confirmed.
- **Freshness tripwire — PASS.** Clean tree → `node scripts/check-field-reference.mjs` exit 0 ("up to date (43 fragment(s))"). Perturbed `tab.mdx` (appended a line) → exit 1: "Fragment out of date: tab.mdx" + "Run … `npm run generate:field-reference` … then commit the result." Side-effect-free: after the failing run the perturbation persisted (no auto-regen) and no other fragment changed. `git checkout -- tab.mdx` → re-run exit 0. Exit-code contract confirmed in source: exit 1 = drift, exit 2 = generation failure (in a `catch`).
- **Completeness — PASS.** Inventory-independent `jq` enumeration (resolving the bare-`$ref` arm `#/definitions/TabFieldConfig` → const `tab`) = 43 distinct types, zero `null`/empty remainder. `comm` against the emitted fragment filenames = empty symmetric difference both directions → SET-EQUAL. Every arm → exactly one fragment (33 options-bearing / 10 header-only / 0 exclusions); `tab` (top-level TabFieldConfig arm) and `tabs` (wrapper with an inline `fields` row) both present and distinct.
- **Include render — PASS.** Built `dist/reference/field-types/select/index.html`: hand-authored intro prose present (`renders a picker over a fixed list…`); generated table present (`<h3 id="select"><code>select</code></h3>` + all four rows `display`/`multiple`/`options`/`searchable`); the fragment's do-not-edit JSX comment ABSENT from the render (component include, not paste); source uses `import SelectOptions from '…/_generated/select.mdx'` + `<SelectOptions />`, no inline table.

**Additional review-time checks:** base-prop leak sweep across all 43 fragment tables = 0 hits; `deriveBaseProperties` against the live schema returns exactly the prescribed 8 names; tier-mechanics sweep (`build-profile|feature.flag|global\.yaml|licen|activation|cross-plugin`) = only defensive anti-leak guidance prose, no leak; installed-source hook check = `astro:config:setup` present in `astro@7.3.2` with `addWatchFile`, `@astrojs/mdx@8.0.1` present; `_generated` tree confirmed outside `src/content/docs/` with no `_`-prefixed routed page.

Restoration confirmed: after `git checkout -- docs-site/src/lib/field-reference/_generated/tab.mdx`, `git status --porcelain` shows nothing under `docs-site/` — working tree clean of stray files. (The build I ran repopulated `dist/`, which is gitignored.)

### Appendix B — Assumption Validation Log & Coordination-Note Disposition

- **A1 ("Astro integration beats a prebuild script for the generator") — Confirmed, honestly.** ds-3-1's documentation step advanced A1 from Assumed/Pending to Confirmed in `spec.md` with grounded evidence: the integration hooked the real `astro:config:setup`, emitted 43 fragments cleanly on `astro build` without fighting the build, held byte-identical idempotence, and passed the freshness tripwire. This is not an overclaim on thin evidence — the phase produced clean, direct, multi-facet evidence, so Confirmed is warranted (an unchanged Pending would have been the finding here). A2 remains Pending (docs build consuming committed artefacts / upstream freshness ownership — no direct evidence yet, correctly held); A3/A5 stay Refined from Phase 1; A4 stays Pending for Phase 5. No stale row.
- **MDX-include-mechanism unknown — settled in prose, no AVL gap.** The spec's "What We Don't Know" §(lines 9–10) named the include-mechanism question; ds-3-2 settled it (component import of `.mdx`). It has no dedicated AVL row and correctly needed none — this is settled-in-prose, not an AVL omission.
- **Open coordination notes — none.** `rg 'COORDINATION-NOTE (open)'` across the spec's `progress/` and `tasks/` returned only prompt-instruction text and prior sessions' explicit "no open notes" confirmations. Nothing to disposition, resolve, or re-carry.

---

## Recommendation: APPROVE

Phase 3 is sound. The spec's riskiest machinery — the parse-and-emit path and the MDX-include mechanism — was reality-tested independently at review time and holds on every axis: the generator keys on `oneOf`, subtracts base properties by schema name (verified equal to the prescribed set, zero leak), captures inline non-`options` config, is idempotent, is guarded by a correctly-scoped freshness tripwire, and emits 43 fragments set-equal to an inventory-independent arm enumeration. The include mechanism genuinely renders prose + an *included* (not copied) table, on a real installed-source-verified hook, with a transferable recipe. Premium stays a bare tier label. The one blocking defect (a hidden type-check red) was caught by the evaluator and remediated in-phase, with the missing gate stood up so it cannot recur out-of-band. A1 was dispositioned honestly.

The two findings are both Low and deferrable: L1 (pin the frequency-derived base set with an equality test — robustness, no current defect) and L2 (the accumulating unlinked-demo-page debt for the ds-9-1 sweep — already carried forward in-page). Section 3 carries four actionable template/config recommendations (the `jq`-null schema-extraction caveat, the Phase-T untracked-tree checksum ergonomics, the MDX self-quoting-comment guidance, and a `docs-type-check` command token) plus the naming of the Phase-2b include-render check as a reusable evaluator pattern.

None of this blocks phase closure. Approve; fold L1 and the Section 3 recommendations into the appropriate downstream work (L1 into ds-6-1/ds-8-1 or a follow-up, the template edits into the catalogue, the `docs-type-check` token into commands.json before the next docs-site code task).
