# Code Review: public-source-launch - Phase 1: Source split

## Summary

Phase 1 separated Pro's editor code from free's source. Six tasks landed in six commits (`4a20e18f` to `aa78f322`, 144 files outside `.context`, +5,399/-2,820):

- **psl-1-1** confirmed the suspected `InsertionPoint` bug (Outcome A) and fixed it. It also hid the Global Sections tab in the section picker's multi-select mode.
- **psl-1-2** moved Pro's `sek/register_extensions` listener to priority 4, so it now runs in production. It added `register_field_types_directory` to the `sek-core` contract and made free's field-type loader read the registered directories.
- **psl-1-3** replaced free's Pro detection with the `sek/editor_extensions` filter and an `extensions` record, moved `getGlobalContentTypeConfig` to Pro (`SEKPro\GlobalConfig`) and deleted the FeatureFlags context chain.
- **psl-1-4** added free's four editor registries and split `main.tsx` into an entry plus `src/editor/bootstrap.tsx`.
- **psl-1-5** moved 40 files to `pro/src/` with Pro's own Vite config, tsconfig, Vitest config and CSS. It collapsed the build to one profile (P1), deleted the upsell (P2) and repointed Pro's manifest keys.
- **psl-1-6** made the free toolchain tolerate an absent Pro, added `check:free-source`, ran the free-only scratch proof and flipped A1 to `Confirmed`.

I re-ran everything independently, and the code side holds:

- All 14 gates are green, and every count and bundle hash matches the evaluators' records.
- The free-only scratch proof passes 8 of 8 commands, and a 99-token sweep of the scratch free dist finds nothing.
- The premium browser flows pass: the Add button, insertion between sections, tab visibility on four screens, the four islands and live preview.
- On the free site, a seeded `__global_wrapper__` section degrades to a preserved `lostValues` stub across save, reload and a second save.
- The 4/5/10/20 priority contract is live, and both version guards are unchanged.

The findings are about decisions and records, not code correctness:

- psl-1-5's schema consequence (D1) is still undecided.
- P3's "one logged skip line" was not applied to the Pro npm scripts.
- A1's Outcome cell leaves out the one split consequence that no Pro suite caught.
- Four Lows: diagram renders, stale diagram nodes, stale "premium" comments, and a wrong meta key in session-003.

## Changes Overview

| File / area | Changes | Assessment |
|---|---|---|
| `src/editor/registries.ts`, `src/editor/bootstrap.tsx`, `src/main.tsx` (+ tests `registries`, `bootstrap`, `editorEffects`) | new registries; bootstrap split; free entry | PASS |
| `src/App.tsx`, `FieldRenderer.tsx`, `ComponentSelectorModal.tsx`, `AddComponentButton.tsx`, `InsertionPoint.tsx`, `sectionsDataLayer.ts` | registry reads; `findInstanceSectionConfig` shared lookup; `isRegisteredSectionConfig` | PASS |
| `src/contexts/{CmsContext,WordPressProvider}.tsx`, `src/test/TestCmsProvider.tsx`; deleted `FeatureFlagsContext*`, `lib/featureFlags.ts`, `GreyedOutTab*`, `strings/upsell.ts` | `extensions` record; P1/P2 deletions | PASS |
| `src/types/index.ts` | `CoreFieldType` + `FieldTypeExtensions` declaration-merge seam | PASS |
| `pro/**` (48 tracked files: 40 `git mv`, plus entry, CSS, types, strings, two new tests, `vite.config.ts`, `tsconfig.json`) | Pro tree and build | PASS |
| `vite.config.ts`, `vite-plugins/{shared-config,feature-flags}.ts`, `feature-flags.d.ts`, `build-profiles/` (premium.yaml deleted), `tsconfig.node.json`, `package.json` | one profile; shared Vite config; Pro scripts | WARN (M2: Pro scripts fail raw in a free-only checkout) |
| `site/web/app/plugins/section-editor-kit/schemas/*.schema.json` | regenerated, `global-section` variant removed (psl-1-5 D1) | WARN (M1) |
| Free PHP: `AdminPages.php`, `MetaBox.php`, `ConfigLoader.php`, `ExtensionRegistryImpl.php`, `section-editor-kit.php`; contract `packages/sek-core/.../ExtensionRegistry.php` | filter producers, registry directories, loader seam | PASS (L3: stale "premium" comments) |
| Pro PHP: `section-editor-kit-pro.php`, `Bootstrap.php`, new `EditorExtensions.php`, `GlobalConfig.php`, `AdminPages.php`, `AssetLoader.php` | priority-4 listener, filter answer, global config helper, manifest keys | PASS |
| PHP tests (free 6 files, Pro 6 files) | new and updated | PASS |
| `scripts/check-free-source.mjs` + test (new), `check-package.mjs`/test, `export-docs-links.mjs`/test, `package-free.mjs`, `package-pro.mjs`/test, `check-package-pro.test.ts` | new guard; allowlist rows removed; absence tolerance | PASS |
| `playwright.config.ts`, `tests/e2e/shared/{global-setup,global-teardown,site-config}.ts`, `tests/fixtures/migrations/parity-cases.json`, one premium spec comment | Pro-absent tolerance | PASS |
| `README.md`, `.context/praxis/config/commands.json` | build notes, new tokens | PASS (M2 touches `notes.free-only-checkout`) |
| `.context/praxis/diagrams/architecture/` (5 files) | psl-1-2/1-4/1-5 updates | WARN (L1 render, L2 stale nodes) |
| Out-of-pipeline sweep | `git log --oneline 4a20e18f~1..HEAD \| rg -v '\[psl-'` printed nothing (rc 1); `git -C docs-site log --since='2026-11-24 16:33'` and `git -C marketing-site log …` printed 0 lines | PASS: no unreviewed commits; nothing committed in either nested repo |

## Validation Results

Docker preflight: `make up SITE=free` 0, `make up SITE=premium` 0, `make isAccessible SITE=free` and `SITE=premium` both HTTP 200, with no retry needed. The gates ran sequentially from a script (exit codes read off each command into `/tmp/tmp.ugeZEtzeUu/gates-summary.txt`). `git status --porcelain` was identical before and after (empty both times).

| Check | Status | Notes (this review vs evaluator record) |
|---|---|---|
| `npm run type-check` | PASS | exit 0 |
| `npm run lint` | PASS | exit 0 |
| `npm run test -- --run` | PASS | 133 files, 2396 tests, the same as the psl-1-6 evaluator |
| `npm run type-check:pro` | PASS | exit 0 |
| `npm run test:pro -- --run` | PASS | 17 files, 163 tests, the same |
| `npm run check:free-source` | PASS | `clean: 277 files scanned, 0 hits`, the same |
| `npm run lint:config:field-types` | PASS | 38 + 1 files, Pro folder linted, no skip line, the same |
| `npm run check:docs-links` | PASS | "is up to date" |
| `npm run build:free` | PASS | `main-DlaXrt3o.js`, `main-6kuS8NaD.css`: byte-identical names to psl-1-5/1-6 |
| `npm run build:premium` | PASS | `main-8zTo6zdq.js`, `main-UC53HLDg.css`, `vendor-react-D9evxmuK.js`, the same |
| `make test` | PASS | free `Tests: 872, Assertions: 8280, Skipped: 1`; Pro `OK (342 tests, 1736 assertions)`; the premium suite ran (the only "skipping" text is the recipe echo) |
| `make check-pot` | PASS | both `.pot` files "up to date" |
| `npm run release:free` | PASS | `OK: every rule passed`, no `BYPASSED`; sha256 `fb363857…dd34263`, equal to psl-1-5's record |
| `npm run release:pro` | PASS | `OK: every rule passed`, no `BYPASSED`; sha256 `f118f6a3…f025fb`, equal to psl-1-5's record |
| Free-only scratch proof (spec AC 1) | PASS | 8/8 exit 0; see Appendix A(c) |
| Playwright `spot-check-premium` (`--output test-results/psl-1-review-premium`) | PASS | 33 passed, the same as psl-1-6 |
| Playwright `spot-check-free` (`--output test-results/psl-1-review-free`), run after the premium project finished | PASS | 25 passed, 2 skipped (the designed `premium-only (skip)` cases), the same as psl-1-6; Pro present, so this is not the free-only stack. Afterwards `git status` was unchanged and `site/web/app/mu-plugins/` was clean |
| Browser, premium and free (agent-browser) | PASS | see Appendix A(c); screenshots `tasks/psl-1-review/handoffs/screenshots/review-*.png` |

## What's Good

- **Registration at module load works as described.** `pro/src/main.tsx` imports `./globalSections/register` before `initSectionEditors`, and the call-site comment states why. `src/editor/registries.ts` follows the `failures.ts` module-store shape exactly. The selector-tab registration takes `{cms, mode}`, which kept the modal ignorant of Pro and folded psl-1-1's multi-select rule into the tab's own `isVisible`.
- **No new descent.** psl-1-4 extracted `findInstanceSectionConfig` (`sectionsDataLayer.ts:117`) from `reconcileSections`' existing fallback and reused it in the `children` branch (`:88`, `:321`). That closed psl-1-1's coordination note without writing a second walker.
- **Mutant discipline caught real things.** The psl-1-2 priority mutant correctly proves only the first expect, which is why the five removal mutants exist. psl-1-5's `'probe-only'` key rename proves the declaration merge narrows. psl-1-5's `@source "."` negative probe proves Pro's CSS input set by producing free's exact CSS hash. psl-1-6 ran 20 checker mutants.
- **Verification against the installed tool, not memory.** psl-1-6 read Playwright 1.59.1's `runner/tasks.js` to settle that `globalSetup` cannot see `--project`, and recorded the free-only-stack run as unproven instead of designing around a guess.
- **The checker's exclusion table carries evidence.** `EXCLUDED_TOKENS` holds one token (`orphaned`) with a measured count and file list. I reproduced it (`rg -n -w -F orphaned src`: 22 hits in 14 files, all generic reconciliation prose or test data).
- **The builds are deterministic.** Every bundle hash and both release ZIP sha256s reproduced the evaluators' values. The scratch copy at a different path also built `main-DlaXrt3o.js`. This is an early signal for A2, though it does not validate A2.

---

## Section 1: Code Findings

Every numbered finding is a change review-fix makes by default. Items that need no change are under Observations.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1. psl-1-5 D1's schema consequence is undecided, and the docs-site schema copy no longer matches its own "byte-identical" contract.** psl-1-5 regenerated free's three schemas, so `type: global-section` no longer validates against free's shipped `section.schema.json` (VS Code YAML validation, `sek` CLI `add-section`). That part is correct under D4: free must not describe a Pro type. The open part is the docs-site copy. `docs-site/src/lib/field-reference/generate.mjs:25-29` declares `section.schema.json` a "Local copy of the monorepo's committed section.schema.json, byte-identical … Never hand-edit the copy". The copy still lists `global-section` (`rg -c global-section` = 1; the monorepo schema has 0). This is the open coordination note at `progress/session-006.md:114` (older copy `session-005.md:126`), addressed to this review.
- **Fix (recommended default):**
  - (a) Accept the free-schema loss with no Pro-side schema extension. Pro is unsold (D2), and only an e2e fixture (`tests/e2e/fixtures/sections/kitchen-sink-premium.yaml:68`) uses the type. Record the decision in the review-fix handoff.
  - (b) Hand the docs-site copy refresh to psl-5-1, the docs-site pages task, by adding a bullet to `project-plan.md` psl-5-1 (after `:489`): "Refresh `docs-site/src/lib/field-reference/section.schema.json` from free's committed schema (psl-1-5 D1 removed `global-section`), then `npm run generate:field-reference`. The generated field reference drops the Pro field type, and `global-sections-authoring.mdx` keeps documenting it in prose."
  - (c) The review-fix flips `session-006.md:114` (and `session-005.md:126`) to `(closed: phase-1-review)`. The documentation step emits `COORDINATION-NOTE (open): [psl-1-review → psl-5-1]` naming the copy.
- **Alternative for the human:** a Pro-side schema extension (Pro ships its own schema fragment that adds the variant). That is new Pro scope while Pro is unsold.
- **Size:** small (one plan bullet, two token flips).

**M2. P3 is implemented incompletely: the Pro npm scripts fail with raw tool errors in a free-only checkout, and `commands.json` `notes.free-only-checkout` claims they skip.** P3 (`project-plan.md:34`) says package.json keeps the Pro scripts and "each is made to work, with one logged skip line, when `pro/` or the Pro plugin is missing". The note says "each Pro-dependent step logs ONE skip line instead of failing or passing silently". psl-1-6's prompt scoped absence tolerance to Playwright, export-docs-links, `lint:config:field-types`, ConfigTransformerTest, parity-cases and the Pro script tests, and never named the package.json Pro scripts.

I probed this in a scratch dir holding only `package.json` and the `node_modules` symlink:

| Script | Exit | Error |
|---|---|---|
| `npm run test:pro -- --run` | 1 | `Could not resolve ".../pro/vite.config.ts"` / `Startup Error` |
| `npm run type-check:pro` | 1 | `error TS5058: The specified path does not exist: 'pro/tsconfig.json'` |
| `npm run build:premium` | 1 | same TS5058 |

The `package:pro`, `check:package-pro` and `release:pro` scripts point at Pro scripts that D12 excludes from the export, so they fail with "Cannot find module" in the public repo.
- **Fix:** add one free-side guard, `scripts/if-pro.mjs <npm-script-args…>`:
  - With `pro/` (or the Pro plugin main file, `isProPluginPresent`'s signal) present, it runs the command unchanged.
  - Otherwise it prints one line: `[<script>] Pro not present (pro/ or the Pro plugin is missing): skipping`.
  - It exits 0 for `test:pro` and `type-check:pro`.
  - It exits 2 for `build:premium`, `package:pro`, `check:package-pro` and `release:pro`, because a build or release that did nothing must not read as a success. Use the checker family's "could not run" code with the same one-line reason.
  - Wire the six scripts through it, give it a small Vitest case per branch, and correct `notes.free-only-checkout` to list the six scripts and their exit codes.
  - If the human prefers loud failure, the fix is the note alone. It must stop claiming "each Pro-dependent step logs ONE skip line".
- **Size:** small to medium.

**M3. A1's row overstates its evidence: the Validation Method says no check found a regression the Pro suites missed, but psl-1-5 D1 is one.** `spec.md:92` reads "Pro and free share one React and sonner instance after the split and no check found a regression the Pro suites missed". Removing `global-section` from free's union removed Pro's field type from the shipped schema. No Pro suite noticed this: free's schema-freshness test (`scripts/lint-config.test.ts`) caught it, and it was accepted as a deviation, not fixed. The single-instance half of A1 is fully supported:
- one `vendor-react` chunk (I re-read the Pro manifest: 42 entries, `_vendor-react-D9evxmuK.js`, imported by `pro/src/main.tsx` and all four islands);
- the Pro toast in free's Toaster;
- the orphan effect rendering in free's tree.

The "Pro's suites catch split regressions" half has one counterexample, on the schema surface.
- **Fix:** edit the A1 row. Name D1 in the Outcome cell: "Pro's suites do not cover Pro's schema surface: psl-1-5 D1 (the `global-section` schema variant leaving free's generated schemas) was caught by free's schema-freshness test, not by a Pro suite." Set the status per the sign-off point below; the reviewer recommends `Refined`.
- **Size:** one `spec.md` cell.

### Low (L)

**L1. The Mermaid renders for the Phase 1 diagram edits were never run, and three open notes wait on them.** psl-1-4 and psl-1-5 edited fences in:
- `overall-architecture.md`
- `reconciliation-flow.md`
- `field-type-addition-surface.md`
- `release-pipeline.md`

Their documentation steps edited with the Edit tool and recorded "fence diff read … render not run", with no `/mermaid-diagram update` result. `field-type-coverage.md` has no fence. I read the fence diff (`git diff 9153999b..HEAD -- <diagram>`): every changed node label stays inside double quotes, I found no new unquoted `;`, `<`, `>` or `/` in a `Note` block, and the one new edge label is quoted. The parse check therefore rests on my read. The notes are `session-006.md:112` and `:113` (older copies `session-004.md:146`, `session-005.md:123`, `:124`).
- **Fix:** after L2's edits, the main thread runs `npx --yes @mermaid-js/mermaid-cli -i <diagram> -o <scratch>/<name>.svg` for the four fenced files and records each exit code. The dispatched review-fix does not run it: the classifier denies mermaid-cli there. The review-fix (or the main thread) then flips `session-006.md:112` and `:113`, and the three older copies, to `(closed: phase-1-review)`.

**L2. `overall-architecture.md` and `field-type-addition-surface.md` still name code Phase 1 deleted or moved.** Neither is flagged `outdated`:
- **(a)** `overall-architecture.md:97-98` draws `CC_USAGE_BTN` ("ComponentCard BarChart button … gated on isPremiumActive") with an edge to `USAGE_DLG`. It is also in the class list at `:228`, and the key point at `:262` lists ComponentCard as call site (2). `ComponentCard` has had no Usage button since `05f88dae` (ifm-7.5-5), and psl-1-3 deleted `isPremiumActive`. psl-1-3's documentation step saw it (`process-reflection-documentation.md`, step 8) and deferred to psl-1-5, which left it.
- **(b)** `overall-architecture.md:45` carries a TODO to draw `FeatureFlagsProvider`, which psl-1-3 deleted.
- **(c)** `field-type-addition-surface.md` node `S4_yes` (`:47`) and Step 4 item 2 (`:150`) still say "(b) `vite.config.ts` define block". psl-1-5 moved the `define` defaults to `vite-plugins/shared-config.ts`, and the same file's "Files touched" line already says so.
- **Fix:** through `/mermaid-diagram update`:
  - remove the `CC_USAGE_BTN` node, its edge and its class-list entry;
  - reword the `:262` key point to the three live call sites;
  - delete the `:45` TODO;
  - change both `field-type-addition-surface` mentions to `vite-plugins/shared-config.ts` `define` defaults.

  The render is left to the main thread (L1).

**L3. Stale "premium" wording in free comments that now describe generic extension behaviour.** D4 lets free comments name Pro history, but these describe current behaviour with the wrong subject:
- `FREE/includes/AdminPages.php:918-922`: "'file' is the premium file … Premium overrides free … premium vs free by directory". Since psl-1-2 the collision envelope is "extension over free" for any registered directory.
- `FREE/includes/Strings.php:255`: the translators comment says "3: premium plugin field-type file path". Make it "extension field-type file path". It is a `#.` comment, not a msgid, and the `check-pot` gate compares msgid sets, so the gate stays green. Phase 2 regenerates the `.pot`.
- `src/hooks/useRegisteredShortcodes.ts:4-5`: "the premium plugin's GET /sek/v1/shortcodes/registered endpoint". Free serves that route (`FREE/includes/RestController.php:160-164, :324-328`, ported in skt-1-3). This file ships in the public free source (Phase 4).
- `src/main.tsx:4-6`: the comment is copied from Pro's entry ("every register module imported above has filled the editor registries"). Free's entry imports none. Reword it to say an extension's entry imports its register modules above this call, and free's registers nothing.
- **Fix:** comment-only edits to the four files.

**L4. `progress/session-003.md` misstates the meta key and A1.** `:84` and `:96` say the round trip read back `_sekeditor_data`. The meta key is `_sek_data` until Phase 2, and the psl-1-3 evaluator read `_sek_data` (`evaluator-result-1.md`, Phase 3 item 5). `:100` says "the stated assumption about Option A … is validated by the passing browser and suite tests", while A1 correctly stayed `Pending` until psl-1-6. The praxis records stand in for git history in the public export (D11), so after the Phase 2 rename the wrong key would read as true.
- **Fix:** change both `_sekeditor_data` to `_sek_data`. Reword `:100` to "A1's evidence lands in psl-1-5 and psl-1-6; this task leaves it `Pending`."

### Observations (no action)

- **The orphan "toast" never existed, and this review's own prompt carried the premise.** `rg -i toast pro/src` hits only `GlobalSectionsTab.tsx`. The orphan hook sets `orphaned: true`, and the card reads "This global section was deleted." So the prompt's "missing orphan toast" item (REQUEST_CHANGES material) is moot, not a defect. psl-1-4 D2 and psl-1-6 D1 record this. The process cause is in Section 2 (spec-assumption-verification) and Section 3 Rec 2.
- **Free `ConfigLoader::getPostTypeHandles()` still excludes the reserved `'global'` stem (`ConfigLoader.php:133-148`).** That is free knowing the name of a Pro config convention. It reads no Pro constant, path or plugin-active check. psl-1-3 dispositioned it as a generic reserved handle with reasons, and its evaluator agreed. A future registry method (for example `register_reserved_post_type_handle`) would be the clean shape. I judge no change for this spec: it would reopen the `sek-core` contract mid-rename.
- **Free PHP tests keep `global-section` as a form-less fixture** (`ConfigTransformerTest`'s `configWithFormLessFieldsAndHandleReferences`). It is free's generic unknown-type save path, and it is not under `src/`.
- **Root config names `pro/`** (`vite.config.ts` `test.exclude`, `tsconfig.node.json` include). This is P3 as decided. The scratch proof shows both are inert without `pro/`.
- **Deviation budget reconciles.** `current_count: 3` = psl-1-4 D2 + psl-1-5 D1 + psl-1-6 D1, all `budget_counted: true`. `sanctioned_count: 2` = psl-1-1 D1 + psl-1-4 D1, both pre-approved. `tasks_with_deviations` = `[psl-1-1, psl-1-4, psl-1-5, psl-1-6]`, which matches every task's array. psl-1-6 D1 restates psl-1-4 D2's fact. It is counted per task by convention, and its session says so. Three budget-counted tasks meet the spec's "three or more tasks deviate" trigger; this phase review is that trigger's instance. Phase 1 used 3 of the plan's 6-12 band in 6 of 31 implementation tasks, which is the upper half the plan predicted.
- **The scratch copy held 36 ignored or untracked entries** (psl-1-6 recorded 37). Among them are `docs-site/`, `marketing-site/`, `docker/free-site/.env`, `site/.env`, `.env`, the free `vendor/`, `site/vendor/`, `site/web/wp/`, playground generated files and `build/`. A fresh clone holds none of these, so the proof is narrower than a fresh clone, as psl-1-6 states. Closing that gap is psl-4-2's job.
- **`order` keys are mixed after insertion** (psl-1-1 observation, psl-1-4 advisory A1). This is pre-existing: array position carries order, and Phase 1 does not touch it.
- **The checker's Pro-module coverage relies on substrings.** A future Pro module whose name lacks every token would pass. All 22 non-generic `pro/src` stems are covered today (psl-1-6 evaluator).

### Process Observations

#### Common Friction Points

1. **agent-browser clicks hang or hit stale refs after a re-render.** psl-1-1 generator (6 times), psl-1-4 generator and evaluator, psl-1-5 evaluator (a stale ref clicked "Insert section at position 4" and then a WP admin link). Each lost 60-120 s to a backgrounded hang. The recovery was always `timeout 20-30` per call plus a fresh `snapshot -i` before each click; I used the same and had no hang.
2. **`documentation/deviation.md` overflows a single Read.** The psl-1-1, psl-1-4, psl-1-5 and psl-1-6 documentation steps each needed a second ranged Read.
3. **A false behaviour premise travelled through the prompts.** `project-plan.md:147` "confirm the orphan toast" became `psl-1-4/generator/prompt.md:78`, `psl-1-4/evaluator/prompt.md:25,:41`, `psl-1-6/generator/prompt.md:69,:78`, `psl-1-6/evaluator/prompt.md:41`, and this review's prompt. That cost two budget-counted deviations.
4. **Seed recipes had to be rediscovered.** The global-section create payload (`POST /sek/v1/global-sections`) and the `__global_wrapper__` `_sek_data` shape: psl-1-1 evaluator, psl-1-6 evaluator, and this review.
5. **A derived-artefact consequence was discovered by the gate, not planned.** Schema regeneration in psl-1-5. Its reflection asks for it to be named in prompts that shrink a schema-generator input.

#### Effective Patterns

- `cp -p` backup plus `cmp` restore for every mutant and probe (psl-1-2, 1-3, 1-4, 1-5, 1-6): no residue in any final diff.
- `SWEEP_DONE exit=$?` markers with a positive control on the Pro dist for every zero-hit sweep (psl-1-4, 1-5, 1-6). Every "clean" result was auditable.
- Sequential gates with exit codes read off each command into logs. No `PIPESTATUS` loss in any step.
- `handoff-runtime-read`: psl-1-5 located manifest keys by identifier and read three predecessor handoffs, so no stale line number reached the code.

#### Prompt Improvement Recommendations

- Behaviour premises get a fact-table row (friction 3; Section 3 Rec 2).
- `deviation.md` gets a ranged-read hint (friction 2; Section 3 Rec 3).
- Type moves name their schema consumers (friction 5; Section 3 Rec 4).
- An agent-browser hang recipe goes into `commands.json` (friction 1; Section 3 Rec 6).
- A seed recipe goes into `commands.json` (friction 4; Section 3 Rec 7).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

| Task | Prescribed (`tasks/index.yaml`) | Self-reported (session `lessons_applied` + narrative) | Code evidence |
|---|---|---|---|
| psl-1-1 | three-outcome-diagnostic-framework, regression-not-reproducible-is-a-valid-outcome, data-layer-context-flow, bundle-rebuild-precondition…, live-user-reproductions-belong-to-agent-browser… | All five. `regression-not-reproducible…` is absent from the index's `lessons_applied` but covered in the narrative ("did not fire as an outcome") | Confirms: observe-then-read (the error string preceded the code read), `_sek_data` readbacks, `build:premium` per edit, no Playwright spec added |
| psl-1-2 | wp-cross-plugin-hook-contract, premium-suite-default-test, one-mutant-per-asserted-attribute, test-failures-never-out-of-scope | All four | Confirms: priority 4 live (`registry.php` eval below), guards unchanged (`git diff` shows only the new third predicate), the production-order test fires no action by hand, the mutant table is complete |
| psl-1-3 | refactors-replace, cross-source-schema-parity, premium-suite-default-test, bundle-rebuild…, data-layer-context-flow | All five | Confirms: old keys gone from all producers and consumers (only `assertArrayNotHasKey` loops and one `pro/` historical docblock name them); I re-derived the parity table (Section 1 What's Good; Appendix A(b)) |
| psl-1-4 | section-callsites-must-mirror…, data-layer-context-flow, refactors-replace, predecessor-scaffolding-cleanup…, post-mount-async-reconciliation, module-store-subscribe-before-publish…, barrel-files, bundle-rebuild… | All eight | Confirms: one shared lookup, no second walker; `<EditorEffects />` after `Toaster`; no barrel; psl-1-1's duplicate `isSynthetic` removed |
| psl-1-5 | refactors-replace, predecessor-scaffolding-cleanup…, build-input-set…, feature-flag-constants-live-in-two-places, bundle-rebuild…, ts-export-visibility-discipline, handoff-runtime-read, test-failures-never-out-of-scope | All eight, plus schema-generation-invariant | Confirms: 32/32 `__FEATURE_*__` names identical in `.d.ts` and `shared-config.ts` (re-diffed); the Pro-only CSS classes count 0 in free and 1 in Pro (re-counted); the temporary import is gone; 0 Pro-only type members (Appendix A(b)) |
| psl-1-6 | playwright-globalsetup-failure-skips-globalteardown, playwright-concurrent-dispatch…, premium-suite-default-test, nested-repo-extraction…, detector-must-not-contain-its-own-token, flip-avl-row-at-validating-phase-not-closure, test-failures-never-out-of-scope, verify-framework-specifics…, one-mutant-per-asserted-attribute | All nine | Confirms, but `premium-suite-default-test`'s spirit (absence handled with a skip, never a silent pass) was applied to the listed paths only, not the Pro npm scripts (M2) |

Most effective: `one-mutant-per-asserted-attribute` (psl-1-2's priority mutant is the case the lesson's facet (b) describes), `verify-framework-specifics-against-installed-source` (Playwright `globalSetup`), `build-input-set-is-what-the-toolchain-reads` (the negative CSS probe), and `handoff-runtime-read`. No prescribed lesson was contradicted by the code. The one non-prescribed lesson that would have prevented a deviation is `spec-assumption-verification` (the orphan toast premise).

### Suggested Actions

1. **Amend `wp-cross-plugin-hook-contract` (the plan asks this review to).** Its index summary states the bug psl-1-2 fixed as the contract.
   - **New index summary:** "WordPress cross-plugin contracts use a strict plugins_loaded priority hierarchy (4 consumer-attaches-listener / 5 owner-instantiates-and-fires / 10 consumer-wires-services / 20 version-compat-guard: a listener attached at 5 or later arrives after the action fired and never runs in production), a typed-registry-via-action pattern (action passes a contract object, not a filter that returns a value; a filter is right only for an editor-data record where each callback merges its own key, e.g. `sek/editor_extensions`), and a six-element version-compat fallback guard; magic priority numbers without inline comments are review-debt. The autoload-safety predicate is duplicated by design (priority 4 and 10) beside the user-visible priority-20 deactivation — consolidating re-introduces the autoload fatal. Prove production order with a test that reads the published registry after the bootstrap's own plugins_loaded, never one that fires the action by hand (psl-1-2: BootstrapTest passed for months while the listener never ran). Constructor-injection sub-pattern (ifm-6-1): … [unchanged]. Edit-order facet (gl-1-1): … [unchanged]."
   - **Detail file `wp-cross-plugin-hook-contract.md`:**
     - Rewrite piece 1 as "Priority hierarchy 4/5/10/20". Describe the consumer's priority-4 closure calling a static `registerExtensionListener()` that attaches the listener, with `register()` staying at 10. Cite psl-1-2 and the pa-1 origin, and keep the reason priority 5 matters.
     - In piece 3's last bullet, change "the guard would race the consumer's registration callback" to the 4/5/10 windows.
     - In the duplicate-predicate paragraph, say the predicate now appears three times (priority 4, 10, 20), naming psl-1-2.
     - Replace "How to verify" bullet 5 with: "a production-order test: after the PHPUnit bootstrap loads both plugins and runs `plugins_loaded`, read `sek_extension_registry()->get_*()`, with a mutant moving the listener back to 10 (psl-1-2 `test_production_load_order_populates_the_published_registry`); a test that calls `do_action('…/register_extensions', $registry)` by hand cannot see priority order."
     - Add a short "Editor-data filter facet" paragraph: a filter returning a keyed record is correct when each callback `array_merge`s its own key and the owner casts the result to an object (`(object)`, so empty serialises as `{}`). Cite psl-1-3's `EditorExtensions::filter`.
   - **Weight:** stays 3. It is still the project's only cross-plugin contract, now proven in production.
2. **Sharpen `spec-assumption-verification` with a behaviour-premise sub-pattern.** "A user-visible behaviour a plan or prompt asks the generator or evaluator to *confirm* (a toast, a notice, a redirect) is an assumption about HEAD. Trace it at task creation (`rg -n toast <module>`), and if absent restate the observable outcome. psl-1-4 D2 and psl-1-6 D1 were the same false premise ('the orphan toast'), carried from `project-plan.md:147` into four prompts and the phase review prompt; each cost a budget-counted deviation." This belongs in the existing lesson, whose subject is exactly unverified author assumptions baked into prompts, not in a new one.
3. **Add a facet to `detector-must-not-contain-its-own-token`: reuse a token list in a new domain only with measured exclusions.** "When a gate reuses another gate's denylist over a new scope (psl-1-6 imported `TIER_A_IDENTIFIERS` into `check:free-source`), run every token over the new domain, read every hit, and exclude a token only with its measured count, file list and reason carried in the detector itself (`EXCLUDED_TOKENS`). Everything else fails closed. A later change to the source list (psl-2-x renaming Tier A) re-opens the measurement." psl-2-1 is prescribed this lesson and builds the rename allowlist, so the facet lands where it will be applied next.
4. **Add a facet to `schema-generation-invariant`: moving a type out of the generator's input moves schema coverage with it.** "Removing a member from a union the schema generator reads (psl-1-5: `'global-section'` leaving `FieldType`) changes every shipped schema and every consumer of them (IDE validation, the CLI, PHP schema-variant tests, docs-site's byte-identical copy). The task that moves the type owns that consequence: name the regeneration, the PHP test, and the copy in its prompt." Evidence: psl-1-5 D1 and its generator reflection.
5. **Weight adjustment: `one-mutant-per-asserted-attribute`, 4 to 5.** It was decisive in psl-1-2 (the priority mutant alone proves only the first expect), psl-1-4 (Toaster-last and slot-removal mutants) and psl-1-6 (20 checker mutants plus the evaluator's reproduction).
6. **No new lesson for "module-graph split through registration at module load".** The mechanism is recorded where its next user will look: the `src/editor/registries.ts` docblock, both entry-point comments, and `overall-architecture.md`'s key point. No later phase of this spec adds a registration. The successor spec (wp.org compliance) does not plan an extension bundle. Revisit if Option B (a runtime extension bundle) is ever taken, because then module-load ordering becomes a cross-bundle contract.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **psl-1-1** (react-component + three-outcome static context): the generator did exactly what the task creation intended. It observed first, chose Outcome A, and made a single-condition multi-select fix. One prompt gap: the section-picker probe's seeded page-type override made Save hang, so flow 3 has no persisted readback (generator reflection). Validations `[type-check, lint, test, build:premium, browser]` were right.
- **psl-1-2** (general + php-evaluator): faithful. The evaluator prompt wrote the domain as the `commands.json` key path `wordpress.premium.domain`, which the evaluator took as a literal hostname (curl 000, one retry). The maker-added `test` validation earned its place: `check-package.test.ts` length assertions changed.
- **psl-1-3** (refactor + evaluator/prompt.md): faithful, with a complete disposition table. The generator had no browser gate, so the `data-layer-context-flow` lesson's round trip was the evaluator's job (generator reflection asks for that to be explicit). The evaluator hit WP's heartbeat "Connection lost" notice and submitted `#post` directly.
- **psl-1-4** (refactor, opus): faithful and well tested. The prompt's orphan-toast premise was false (D2). The fact table never checked it (see the review-loop note below).
- **psl-1-5** (refactor, opus): faithful. It used the plan's preferred declaration-merge shape and recorded the decision with a mutant. The schema regeneration was unplanned (D1), and the generator asks that prompts name it.
- **psl-1-6** (general): faithful on every listed path, and it verified Playwright against the installed source. The prompt's absence list did not include the package.json Pro scripts that P3 names (M2), and it repeated the toast premise (D1).
- **Prompt-review rounds:** four phase-wide rounds, with identical files in each task folder.
  - Round 1 carried a 155-row live-tree fact table (131 true, 18 false, 6 unverifiable).
  - Rounds 2-4 were delta reviews marking RESOLVED/REGRESSED.
  - Round 3 met the stop rule (APPROVE, Lows only). Round 4 was a Lows-only round per the maker, and `create-next-tasks` Step R1 allows that.
  - Two prompt facts proved wrong at execution and are missing from the round-1 table: the orphan toast (`psl-1-4/generator/prompt.md:78`) and the `wordpress.premium.domain` placeholder (`psl-1-2/evaluator/prompt.md:26`). The table's fact classes (paths, counts, identifiers, commands, tool behaviours) have no row type for a user-visible behaviour premise. That is Rec 2.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|---|---|---|---|
| psl-1-1 | templates/base/standard-pipeline.yaml | 9 | static context `insertion-point-diagnostic.md` from `three-outcome-categorisation-context.md` on a `react-component.md` backbone; evaluator ran flow 3 via Vitest, not a live re-seed |
| psl-1-2 | templates/base/standard-pipeline.yaml | 9 | `php-evaluator.md` with a browser phase added; domain placeholder taken literally |
| psl-1-3 | templates/base/standard-pipeline.yaml | 11 | refactor generator without a browser step; the evaluator carried the round trip |
| psl-1-4 | templates/base/standard-pipeline.yaml | 10 | none structural; D2 from the prompt premise |
| psl-1-5 | templates/base/standard-pipeline.yaml | 10 | none structural; D1 schema regeneration unplanned |
| psl-1-6 | templates/base/standard-pipeline.yaml | 13 | general generator with a scratch-proof section and an A1-evidence section for the documentation flip |

### Pattern Observations

- **Customisation candidates:**
  - "Browser flows with `_sek_data` readback, reload and `cmp`" were customised into five of six evaluator prompts (psl-1-1, 1-3, 1-4, 1-5, 1-6). `evaluator/prompt.md` already has a data-layer readback section, so this is an instance of it, not a new template.
  - The "theme gate" (only `sage` ships `global.yaml`; switch and restore) was repeated in five prompts. It belongs in `commands.json` beside the seed recipe (Rec 7).
- **Context removal candidates:** none observed. Every generator reported its context as read and load-bearing.
- **Optional step candidates:** none. Every pipeline step ran in every task.
- **Handoff format candidates:** documentation steps for tasks with diagrams edited fences with the Edit tool and recorded "render not run". That produced two coordination notes for overlapping diagram sets (psl-1-4, psl-1-5) and left the stale nodes in L2. Rec 5 targets it.

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: `.context/praxis/templates/evaluator/prompt.md` § `### Bundle Freshness Check (Browser-Validated TypeScript Edits)` and § `### Build Invariants` (plus `### Build Invariant — Deletion-Completeness Check`)
- **Change**:
  - (a) Replace the paragraph at `:559` ("**Phase 1 `npm run build` only rebuilds the premium profile.** …") with: "**`npm run build` is the free build; Pro builds separately.** Since public-source-launch psl-1-5 (plan decision P1) there is one build profile, `build-profiles/free.yaml`. `npm run build` (alias `build:free`) writes `site/web/app/plugins/section-editor-kit/dist`, and `npm run build:premium` (`tsc -p pro/tsconfig.json --noEmit && vite build --config pro/vite.config.ts`) writes `site/web/app/plugins/section-editor-kit-pro/dist`. A task whose diff touches `src/`, `pro/src/`, `vite-plugins/`, `vite.config.ts`, `pro/vite.config.ts` or `build-profiles/free.yaml` runs both builds before any browser scenario on either site. A Pro-only diff (`pro/src/**`) needs `build:premium`; a free diff needs both, because Pro's bundle includes free's source."
  - (b) In the Build Invariants and Deletion-Completeness code blocks (`:305`, `:309`, `:340`, `:343`), replace `site/web/app/plugins/wp-component-editor/dist/assets/*.js` with `site/web/app/plugins/section-editor-kit/dist/assets`, and `wp-component-editor-pro` with `section-editor-kit-pro`. Replace `grep -l "$sym" … > /dev/null` with `rg -uu -g '!*.map' -l -F -- "$sym" <dir>`. The host `grep` is aliased (shell-hazards hazard 4), and the free build is unminified, so a retained source comment counts.
  - (c) Add one line to the leak check: "a Pro module's exported symbols are enumerated from `pro/src` (`rg -o '^export … ([A-Za-z0-9_]+)' -g '!*.test.*' pro/src`), minus generic words such as `resolve`, with the Pro dist as the positive control."
  - After the edit, the review-fix (or whoever lands this Rec) flips the open note at `progress/session-006.md:115` (older copy `session-005.md:127`) to `(closed: phase-1-review)`. If the human declines this Rec, re-address that note to the template's owner instead.
- **Evidence**: the open note `[psl-1-5 → psl-1-review]` at `progress/session-006.md:115`; this review's leak sweep (31 Pro exports, `resolve` excluded as generic, 0 free hits).
- **Rationale**: every Phase 2 evaluator runs this template on the new layout. The stale note sends it to build only Pro, and the stale paths sweep a directory that does not exist, which returns a false clean.

**Recommendation 2** (priority: medium)
- **Template**: `.frameworks/praxis/routes/create-next-tasks/SKILL.md` § `### Step R1 — Spawn Review Subagent`, item 7 (the live-tree fact check)
- **Change**:
  - Add a fact class after "tool behaviours": "**behaviour premises**: any user-visible behaviour a prompt asks the generator or evaluator to confirm or reproduce (a toast, a notice, a redirect, a tab). The row's check traces it in HEAD's source (`rg -n '<toast|notice text>' <module>`). A premise absent from HEAD is `FALSE`, and the fix restates the observable outcome the code does produce."
  - Add one sentence: "A `commands.json` key path written inline (`wordpress.premium.domain`) is resolved to its value in the prompt; a path where a value belongs is a `FALSE` row."
- **Evidence**:
  - psl-1-4 D2 and psl-1-6 D1: the same false premise, two budget-counted deviations, from `project-plan.md:147` through `psl-1-4/generator/prompt.md:78` and `psl-1-6/generator/prompt.md:69`.
  - The psl-1-2 evaluator's curl 000.
  - Round 1's 155-row table had no row for either.
- **Rationale**: the table already catches wrong paths and counts. A behaviour premise is the same kind of fact against the same tree, and it costs one `rg`.

**Recommendation 3** (priority: medium)
- **Template**: `.context/praxis/templates/documentation/standard.md`, the opening runtime-switch paragraph (before `## Your Task`)
- **Change**: after "read `.context/praxis/templates/documentation/deviation.md` and follow it in full", add: "(it exceeds one Read: read it in two ranges, `offset 1 limit 380`, then `offset 381`, as its own section map says)".
- **Evidence**: the psl-1-1, psl-1-4, psl-1-5 and psl-1-6 documentation reflections each report the truncated first Read and a second call.
- **Rationale**: four of four deviation-format steps in the phase paid the same extra call.

**Recommendation 4** (priority: medium)
- **Template**: `.context/praxis/templates/generator/refactor.md` § `### Interface-Extension Pre-Sweep`
- **Change**: add a paragraph: "**Generated-artefact consumers of a type.** When the refactor removes or moves a member of a type that `scripts/generate-schema.js` reads (`SectionConfigField`, `PostTypeConfig`, `FieldTypeConfig`, the `FieldType` union), the shipped JSON schemas change. List the consumers before editing: `npm run generate:schema && npm run check:schema`, `ConfigTransformerTest`'s schema-variant guard, and docs-site's byte-identical copy (`docs-site/src/lib/field-reference/section.schema.json`, refreshed by hand per `generate.mjs`). Treat a schema change as part of the deliverable, not a surprise."
- **Evidence**: psl-1-5 D1 (unplanned, budget-counted), its generator reflection's first suggestion, and M1 here.
- **Rationale**: the consequence was found by a gate after the fact and left a decision open across two steps.

**Recommendation 5** (priority: medium)
- **Template**: `.context/praxis/templates/documentation/standard.md` § `### Step 4: Evaluate Diagrams (Conditional)`
- **Change**: add item 3: "Sweep each listed diagram for every identifier this task deleted or renamed (`rg -n -F '<identifier>' <diagram>`, taking the identifiers from the generator's deletion table and refactor sweeps). Any hit is at least a minor update, made here, not deferred to a later task. Record each diagram's `/mermaid-diagram update` result. In a dispatched step the Mermaid render is denied, so record 'render left to the main thread' once per diagram and emit one coordination note per phase review, not one per task."
- **Evidence**:
  - psl-1-3 deleted `isPremiumActive` and `FeatureFlagsProvider`, and its documentation step saw both in `overall-architecture.md` and deferred them. psl-1-5 left them (L2).
  - psl-1-4 and psl-1-5 emitted two overlapping render notes (L1).
- **Rationale**: a deleted identifier left in a diagram is cheap to catch at the task that deletes it, and expensive at review.

**Recommendation 6** (priority: medium)
- **Template**: `.context/praxis/config/commands.json` → `browser-testing` (new key `click-hang`)
- **Change**: "Wrap every agent-browser call in `timeout 30` and run `snapshot -i` (scoped with `-s '[data-slot=dialog-content]'` inside the selector modal) immediately before every click in the editor, because the editor re-renders and refs go stale. A hung call needs `agent-browser close` and a fresh login. Pro's global-section Delete raises a native `confirm()` that stalls the next command: wrap that click too, and verify the delete with `wp eval`."
- **Evidence**: the psl-1-1 generator (6 hangs), psl-1-4 generator and evaluator, psl-1-5 evaluator (stale ref clicked a WP admin link). This review used the recipe and had no hang.
- **Rationale**: four steps rediscovered the same recovery.

**Recommendation 7** (priority: low)
- **Template**: `.context/praxis/config/commands.json` → `classic-theme-testing` (new key `global-section-seed`)
- **Change**: record the premium recipe:
  - Theme gate: only `sage` ships `config/post-types/global.yaml`. Read the active theme, switch, and restore.
  - Create a global section: `wp.apiFetch({path:'/sek/v1/global-sections', method:'POST', …})` from an admin page, or the `sek-global-sections-edit&action=create` screen. Re-fill Name after adding the section (psl-1-4 evaluator friction).
  - A `__global_wrapper__` envelope is `{"id":"<uuid>","handle":"__global_wrapper__","values":{"reference":{"unique_id":"<id>"}}}` inside `page_tabs.content_tab.content`, written with `wp eval-file` + `update_post_meta($id,'_sek_data',wp_slash($json))`.
- **Evidence**: the psl-1-1 and psl-1-6 evaluator reflections; this review's free-site stub seed.
- **Rationale**: three steps rebuilt this by reading `RestController.php` and earlier readbacks.

**Recommendation 8** (priority: low)
- **Template**: `.context/praxis/templates/composition-diagram.md` § `### generator/three-outcome-categorisation-context.md`, Examples list
- **Change**: add an example: "Diagnose a suspected UI bug in the live editor and fix it if real — public-source-launch psl-1-1 (`insertion-point-diagnostic.md` static context on a `generator/react-component.md` backbone; agent-browser flows run and the error captured before any source read; Outcome A, a one-argument fix plus a red/green Vitest case; evaluator passed at iteration 1)."
- **Evidence**: psl-1-1 reached Outcome A cleanly on iteration 1, its D1 was pre-approved, and both reflections report no friction from the framing.
- **Rationale**: the catalogue lists only `general.md` as the backbone. A React backbone with a browser diagnostic is a distinct, proven pairing.

---

## Phase 1-Specific Analyses

### Appendix A: Source split closure

Verdicts follow the AC Domain Rule: each universally quantified item enumerates its domain from the live tree or built output, and the command and member count are recorded beside the verdict.

**(a) The Phase 1 goal, clause by clause**

| Clause | Verdict | Domain, command and count |
|---|---|---|
| "Free `src/` holds no Pro code" | MET | `npm run check:free-source`: 277 files, 0 hits (Tier A minus `orphaned` plus the added tokens). Pro export symbols in the free dist: 31 symbols from `rg -o '^export …' -g '!*.test.*' pro/src` (minus generic `resolve`), `rg -uu -g '!*.map' -c -w -F -f` over `FREE/dist/assets`: rc 1 (0 hits); Pro dist control: 21 symbols hit. `rg -l "@pro/" src`: 0 files. One stale comment (`useRegisteredShortcodes.ts:4`) misnames a free endpoint as premium: wording, not Pro code (L3). |
| "and builds, type-checks, lints and tests alone" | MET | Scratch proof, 8/8 exit 0 (part (c)). |
| "Pro's TypeScript lives in `pro/src/`" | MET | `git ls-files pro`: 48 files (29 non-test under `pro/src`). Pro manifest entry keys: `pro/src/main.tsx` plus four `pro/src/admin/**` islands. The free manifest has only free entries. |
| "and registers into free-owned registries before init" | MET | `pro/src/main.tsx:1-9` import order (css, register, bootstrap) with the call-site comment. Named tests re-run: `src/editor/bootstrap.test.tsx` "registration before init keeps such a saved section as an instance" and `pro/src/globalSections/savedWrapper.test.tsx` "registration before init keeps a saved wrapper as an instance" (25 + 18 tests, exit 0). Browser: the wrapper survives reload on premium (part (c)). |
| "Free PHP learns about extensions only through the PHP registry and an editor-data filter" | MET | The prompt's sweep `rg -n "section-editor-kit-pro\|SEK_PRO_\|is_plugin_active\|getGlobalContentTypeConfig\|globalSections\|isPremiumActive" FREE/includes FREE/section-editor-kit.php`: 2 hits, both `DocsLinks.php` docs keys (out of scope per psl-1-3). The wider sweep for `premium\|pro\|SEKPro\|global.yaml\|'global'`: 31 lines, all comments except the reserved `'global'` handle (Observation). `wp eval-file` on free: registry empty, `editor_extensions_cb: false`, `extensions_post: []`. |

**(b) Spec § Requirements → "Source split"**

| Bullet | Verdict | Evidence |
|---|---|---|
| 1. Free `src/` contains no Pro modules, no Pro-only strings, no Pro-only type members, no flag that exists only to gate Pro | MET | Modules: checker 277/0, plus 31 Pro exports at 0 in the free dist. Strings: `rg -n -i "premium\|\bpro\b\|global section\|upgrade" src/strings` 0 hits. Type members: all 49 `src/types/index.ts` exports enumerated, each checked with `rg -l -w` over `src` excluding `index.ts`. 18 have no in-`src` consumer; 16 of those are free API or schema types (`*FieldOptions`, `FieldTypeConfig`, `ValidationRuleType`, `CompoundValue`, read by `scripts/generate-schema.js`, 0 Pro consumers). `FieldType` is the core union, used 3 times inside `index.ts`. `FieldTypeExtensions` is the generic empty merge seam. Pro-only members: 0 (`SectionDescentPath` moved in psl-1-5). Flags: 32 `__FEATURE_*__` constants, identical sets in `.d.ts` and `define`; `build-profiles/free.yaml` has no `false` group; the two global-section constants are deleted; the 21 field flags stay by P1. |
| 2. `npm run build`, `type-check`, `lint`, `npm test` pass in a scratch copy with `pro/` and the Pro plugin deleted; the default build is the free build into the free dist | MET | Scratch proof (part (c)): the build wrote 71 files to the copy's free `dist/` (deleted first); `vite.config.ts` has no Pro output path. |
| 3. Pro builds from `pro/src/` plus free `src/` as one module graph and keeps its behaviour (tab, field, orphan reconciliation, four islands, upsell path); Pro's Vitest and e2e pass | MET | One graph: Pro manifest 42 entries, one `vendor-react` chunk shared by main and the four islands. Tab and field: browser flows A and B (part (c)). Orphan reconciliation: `npm run test:pro` includes `orphanEffect.test.tsx` (green), and the psl-1-4 and psl-1-6 evaluators' independent browser runs show `orphaned: true` with `unique_id` intact. Islands: four mounted and fetched (part (c)). Upsell path: deleted by P2 (decided scope); a Pro site without `global.yaml` shows no tab (`review-08-premium-no-globalyaml-no-tab.png`). Pro Vitest 17/163; Pro e2e `spot-check-premium` 33 passed (this review). |
| 4. Registration at module load before `initSectionEditors()`; a page saved with global sections round-trips under Pro and degrades to preserved `lostValues` stubs without Pro | MET | Under Pro: flows A and B saved, read back, reloaded, read back, with `cmp` identical and the hidden input equal to the DB ignoring `order`. Without Pro: free page 444 seeded with the premium readback's wrapper (`4aa3e5c3-…`, `bdec56db-…`). The loaded hidden input is `{"id":"4aa3e5c3-…","handle":"__global_wrapper__","order":1,"lostValues":{"reference":{"unique_id":"bdec56db-…"}}}`. Save without editing: the DB holds the same stub. Reload: the same. A second save is byte-identical (`review-readback-free-stub-*.json`). The page was deleted afterwards. |
| 5. Free PHP learns about extensions only through the PHP registry and the editor-data filter; it reads no Pro constant or Pro path | MET | As (a) clause 5. Plus the free field-type loader reads `sek_extension_registry()->get_field_types_directories()` through `getExtensionFieldTypesDirectories()` (`AdminPages.php:837`); `isPremiumPluginActive`/`getPremiumFieldTypesDirectory` are gone. |

**(c) Spec acceptance criteria 1 and 2**

- **AC 1, MET.** "In a scratch copy with `pro/` and the Pro plugin removed, the free build, type-check, lint and unit tests pass, and the free bundle contains no Pro identifiers."
  - Setup: scratch `/tmp/tmp.ugeZEtzeUu/scratch` (realpath outside the repo); `rsync -a --exclude node_modules`; `node_modules` symlinked; `pro/`, `site/web/app/plugins/section-editor-kit-pro/`, `docker/premium-site/` and the free `dist/` deleted (each confirmed absent).
  - Commands, all exit 0:
    - `npx tsc -b --force && npx vite build` (`main-DlaXrt3o.js`, the real-tree hash at a different path)
    - `npx tsc -b --force --noEmit`
    - `npm run lint`
    - `npm run test -- --run`: 133 files, 2395 passed, 1 skipped; the skip lines from `package-pro.test` and `export-docs-links.test` are present
    - `npm run check:free-source`: 277/0
    - `npm run lint:config:field-types`: 38 files plus one skip line
    - `npx playwright test --list --project=spot-check-free`: 27 tests in 9 files, one config skip line
    - `node scripts/export-docs-links.mjs --check`: one skip line, "is up to date"
  - Dist sweep: a 99-token file (`CHECKED_TIER_A` + `ADDED_TOKENS` + moved-module stems and Pro handles such as `GLOBAL_SECTION_WRAPPER_CONFIG`, `__globalWrapper`, `sek-mass-migration`, `SEKPro`), `rg -uu -g '!*.map' -c -F -f` over the scratch free dist: rc 1, 0 lines. Positive control on the real Pro dist: 10 files.
  - Real tree: `git status --porcelain` unchanged; real-tree `npx tsc -b --force --noEmit` exit 0 (restores the shared tsbuildinfo); scratch removed (`test -e` false).
  - What the copy holds that a fresh clone would not: 36 ignored or untracked entries (listed under Observations), notably `docs-site/` and `marketing-site/` (both included by D12, but absent from a monorepo clone), the free `vendor/`, and the `.env` files.
- **AC 2, MET.** "Pro's suites pass, and the global-sections flow works in the browser, including insertion between sections."
  - Suites: Pro Vitest 17/163, Pro PHPUnit 342/1736, `spot-check-premium` 33 passed.
  - Browser, premium (`sage` for the run, `starterkit` restored, `make isAccessible SITE=premium` 200, `git status -- site/web/app/themes` empty). Page 783 was seeded with two heroes, then deleted after the run. The page loaded `main-8zTo6zdq.js` (fresh) and `extensions: {"globalSections":{"enabled":true,"editContext":false}}`.
    - **Flow A**, "Add a section" → Global Sections → "PSL diagnostic global": saved `[hero A, hero B, __global_wrapper__(bdec56db-…)]`; reload: DB `cmp` identical and hidden input equal (`review-01-premium-add-global-tab.png`, `review-readback-premium-add.json`).
    - **Flow B**, "Insert section at position 2" → Global Sections → pick: saved `[hero A, __global_wrapper__(bdec56db-…), hero B, __global_wrapper__(bdec56db-…)]`, the new wrapper at index 1 between the heroes; reload: `cmp` identical and hidden input equal; `agent-browser errors` empty (`review-02-…`, `review-03-…`, `review-readback-premium-insert*.json`).
    - **Tab absence:** the config editor modal (from "Add a field") shows only Sections and Clipboard, with `extensions … editContext: true` (`review-05-…`). Pro's `sek-global-sections-edit&action=create` modal shows only Sections and Clipboard (`review-06-…`).
    - **Islands:** `sek-global-sections` loads `globalSectionsList-YOmkRhDX.js`, its Usage popup fetched "Usage for "PSL diagnostic global"" with two pages; `sek-pro-section-usage` mounts `#sek-section-usage-list` with 2 rows; `sek-config` injects 11 Usage buttons on 11 rows; `sek-mass-migration` mounts with the handle select populated (`hero`) (`review-07-*.png`).
    - **Live preview:** the "Live Preview" iframe body reads "Review Hero A / PSL global hero / Review Hero B / PSL global hero", in saved order (`review-04-…`).
  - Browser, free: page loaded `main-DlaXrt3o.js` and `extensions: {}`; modal tabs Sections and Clipboard only (`review-09-…`); a Hero with "PSL1 review free headline" saved, read back and reloaded, `cmp` identical (`review-10-…`, `review-readback-free-smoke.json`); test pages deleted.
  - Contract (lesson `wp-cross-plugin-hook-contract`):
    - Priorities live: Pro `plugins_loaded` closures at 4/10/20 (`section-editor-kit-pro.php:122-129, :162-170, :178-201`), free fires at 5 (`section-editor-kit.php:153-176`).
    - The predicate diff in the phase adds only the third copy.
    - `wp eval-file` of `sek_extension_registry()` on premium: `field_types: [auto-uuid, global-section]`, `tables: [section_usage, global_sections]`, `dirs: [/var/www/html/web/app/plugins/section-editor-kit-pro/configs/field-types/]`, published true.
    - `wp plugin list` before and after one admin request (302) and one front request (200): both plugins `active 1.0.0`.
  - Parity (lesson `cross-source-schema-parity`, re-derived from source):

    | Key | MetaBox | AdminPages | Pro edit page | Pro filter | TS consumer |
    |---|---|---|---|---|---|
    | `extensions` | `(object)` of filter, `{}` when empty or non-array | same | `(object) EditorExtensions::record(globalConfig !== null, true)` | `array_merge($earlier, record(enabled, screen === 'config-editor'))` | `Record<string, unknown>`, `?? EMPTY_EXTENSIONS` |
    | `globalSections.enabled` | absent | absent | bool | bool | `=== true` only |
    | `globalSections.editContext` | absent | absent | `true` | true iff `screen === 'config-editor'` | `=== true` only |
    | old keys | absent | absent | absent | absent | absent |

    Live: premium post `{enabled:true, editContext:false}`, config editor and Pro edit page `{enabled:true, editContext:true}`, premium under `starterkit` `{enabled:false, …}`, free `{}`. All match.

**(d) Testing Strategy, Phase 1 items**

| Item | Verdict | How proven |
|---|---|---|
| Vitest: registration before reconcile | MET | `bootstrap.test.tsx` and `savedWrapper.test.tsx` "registration before init …" (re-run by name, exit 0) |
| Vitest: Pro-absent degradation to `lostValues` | MET | `bootstrap.test.tsx` and `savedWrapper.test.tsx`: three stub cases each, including the round trip and recovery (re-run by name) |
| Vitest: selector-tab visibility | MET | `ComponentSelectorModal.test.tsx` registered-tab block (neutral fixture) plus `pro/src/globalSections/register.test.tsx` `isVisible` matrix (14 tests, green in `test:pro`) |
| Vitest: field-component lookup | MET | `registries.test.ts` (19) plus `FieldRenderer.test.tsx` registry cases (built-in wins, duplicate replaces, compound passes `null` uncoerced) |
| The bootstrap split | MET | `src/editor/bootstrap.tsx` exists; `src/main.tsx` is css plus the init call; `bootstrap.test.tsx` runs the real `initSectionEditors()` |
| A free-only suite with no Pro imports | MET | Scratch `npm run test -- --run` 133 files exit 0 with `pro/` deleted; `rg -l "@pro/" src` 0 |
| Browser checks (free editor, Pro tab and field including insertion, four islands, live preview) | MET | Part (c), this review's own runs |
| Line 2: Pro's Vitest after the split | MET | `npm run test:pro -- --run` 17/163 (this review) |
| Line 2: Pro's e2e after the split | MET | `spot-check-premium` 33 passed (this review) |
| Line 2: free's e2e suite on a free-only stack | **UNMET in Phase 1** | Not run on a stack without the premium site. psl-1-6 proved that with Pro present `globalSetup` requires both sites (Playwright 1.59.1 hides `--project` from setup), and only `--list` was proven in a Pro-absent copy (27 tests). This review re-ran `spot-check-free` with Pro present (25 passed, 2 designed skips), which does not prove the free-only stack. Carried by `COORDINATION-NOTE (open): [psl-1-6 → psl-4-2]` at `progress/session-006.md:111`; owner confirmation is a sign-off point. |

**Coordination-note register** (`rg -n 'COORDINATION-NOTE \((open|closed)' progress spec.md`: 15 lines):

- **Closed as found:** `session-001:95`, `session-002:64`, `session-004:142`, `session-005:125`.
- **Live open notes, dispositioned once against the newest copy (`session-006`):**
  - `:111` `[psl-1-6 → psl-4-2]` free-only-stack e2e: **(c) re-carry**. psl-4-2 is not yet run and owns the clone that produces a free-only stack. Its task creation must add the run (sign-off).
  - `:112` and `:113`, diagram renders: **(b) routed as L1**.
  - `:114`, schema D1: **(b) routed as M1**.
  - `:115`, evaluator template: **(b) routed through Section 3 Rec 1**; it is flipped when that Rec lands.
  - `:116` `[psl-1-6 → psl-4-1]` export must exclude `docker/premium-site/`, plus the `SITE ?= premium` default: **(c) re-carry**. psl-4-1 owns the export manifest and has not run.
- **Superseded older copies, which close with their newest copy:** `session-004:146`, `session-005:123`, `:124`, `:126`, `:127`.

**AVL checkpoint:**
- A1 is terminal (`Confirmed`). `Validated When` reads "Phase 1 (psl-1-5, psl-1-6)".
- Every item the `Validation Method` cites exists:
  - the manifest's single `vendor-react` chunk (re-read);
  - the `a1-0{1..4}` and `eval-0{1..4}` screenshots, in `tasks/psl-1-6/handoffs/screenshots/`;
  - the suite counts, re-run equal: Pro Vitest 163, Pro PHPUnit 342, premium Playwright 33;
  - psl-1-1's before-state section;
  - psl-1-5's browser results.
- The Outcome cell's claim is overstated (M3).
- A2 to A8 stay `Pending` with later validating phases.

### Appendix B: Phase-1 identifiers for the Phase 2 rename mapping

This is a hand-off list for psl-2-1's task creation, not a rename. It was enumerated with `git diff 9153999b..HEAD -- site/web/app/plugins packages` (added lines, `sek`-family tokens) plus the new-file list.

| Identifier | Introduced / moved | File(s) | D5/D6 row (or allowlist reason) |
|---|---|---|---|
| `sek/editor_extensions` (filter; free fires, Pro answers) | new, psl-1-3 | `FREE/includes/MetaBox.php:78`, `FREE/includes/AdminPages.php:576`, `PRO/includes/Bootstrap.php:126`; tests `MetaBoxTest`, `AdminPagesTest`, `EditorExtensionsTest`; comments in `src/contexts/CmsContext.tsx:77` and `pro/src/globalSections/globalSectionsExtension.ts` | D5 "`sek/*` hooks → `sekeditor/*`": `sekeditor/editor_extensions` (free-owned hook; Pro's callback moves in the same slice) |
| `sek/register_extensions` (existing action; new priority-4 listener) | listener moved, psl-1-2 | `PRO/section-editor-kit-pro.php:122-129`, `PRO/includes/Bootstrap.php:46`, `FREE/section-editor-kit.php:170` | D5 hooks row: `sekeditor/register_extensions`; both plugins in one slice (lesson `wp-cross-plugin-hook-contract`, edit-order facet) |
| `ExtensionRegistry::register_field_types_directory()` | new contract method, psl-1-2 | `packages/sek-core/src/Contracts/ExtensionRegistry.php:57`, `FREE/includes/ExtensionRegistryImpl.php:50` | No prefix (class method). Covered by the D5 namespace row `SEK\Core\` → `SEKEditor\Core\` |
| `ExtensionRegistryImpl::get_field_types_directories()` | new, psl-1-2 | `FREE/includes/ExtensionRegistryImpl.php:78` | Class method; namespace row `SEK\` → `SEKEditor\` |
| `AdminPages::getExtensionFieldTypesDirectories()` (protected seam) | new, psl-1-2 | `FREE/includes/AdminPages.php:837`; test overrides in `AdminPagesFieldTypeLoaderTest.php:48`, `AdminPagesTest.php:63` | Class method; namespace row |
| `$GLOBALS['sek_extension_registry']` (read by the new seam) | existing slot, new reader | `FREE/section-editor-kit.php:176`, `AdminPages.php` seam | D5 "`$GLOBALS['sek_*']` slots → `sekeditor_*`"; the seam's read moves with it |
| `sek_extension_registry()` | existing, new call sites (Pro tests, the seam) | `FREE/section-editor-kit.php`, `PRO/tests/BootstrapTest.php` | D5 "`sek_*` functions → `sekeditor_*`" |
| `SEKPro\EditorExtensions` (`record()`, `filter()`, `CONFIG_EDITOR_SCREEN`) | new class, psl-1-3 | `PRO/includes/EditorExtensions.php` | D6 namespace `SEKPro\` → `SEKEditorPro\`; members unprefixed |
| `SEKPro\GlobalConfig::load()` (Pro's helper for the global config, replacing free's `getGlobalContentTypeConfig`) | new class, psl-1-3 | `PRO/includes/GlobalConfig.php` | D6 namespace row |
| `SEKPro\Bootstrap::registerExtensionListener()` | new static method, psl-1-2 | `PRO/includes/Bootstrap.php:44` | D6 namespace row |
| `SEK_PRO_PLUGIN_DIR . 'configs/field-types/'` | new use site, psl-1-2 | `PRO/includes/Bootstrap.php` `onRegister()` | D6 `SEK_PRO_*` → `SEKEDITORP_*` |
| `SEK_VERSION` / `SEK_PRO_REQUIRES_SEK_VERSION` (third predicate copy at priority 4) | new copy, psl-1-2 | `PRO/section-editor-kit-pro.php:124` | D5 `SEK_*` → `SEKEDITOR_*`; D6 `SEK_PRO_*` → `SEKEDITORP_*`. Three predicate copies now, all in one edit (edit-order facet) |
| Pro test classes `GlobalConfigTest`, `EditorExtensionsTest`; temp dirs `sek-pro-global-config-test`, `sek-pro-extensions-test`, `sek-missing-ext` | new, psl-1-2/1-3 | `PRO/tests/*`, `FREE/tests/AdminPagesFieldTypeLoaderTest.php` | Classes: the Pro tests namespace row. Temp dir names: allowlisted (D5 "file and directory names") |
| Filter context values `'post'`, `'config-editor'`; data-cms key `extensions`; record key `globalSections` | new, psl-1-3 | MetaBox, AdminPages, Pro `EditorExtensions` | Not PHP-registered identifiers (data keys without the prefix): no rename |
| Pro manifest keys `pro/src/main.tsx`, `pro/src/admin/**` | moved, psl-1-5 | `PRO/includes/AssetLoader.php`, `PRO/includes/AdminPages.php` | Allowlisted (file and directory names) |
| `[SEK] Extension field-type …` collision warning text | reworded, psl-1-2 | `FREE/includes/AdminPages.php` `emitCollisionWarning()` | Log text: psl-2-1 decides with the other `[SEK]` log prefixes (none is in the D5 table today) |
| TS names that mirror PHP-registered names: `CmsData.extensions` / `CmsContextValue.extensions` (data-cms key), `readGlobalSectionsExtension` (reads `globalSections`) | new, psl-1-3/1-5 | `src/contexts/CmsContext.tsx`, `pro/src/globalSections/globalSectionsExtension.ts` | Mirror unprefixed data keys: no rename. Their comments naming `sek/editor_extensions` move with the hook |
| `check:free-source` imports `TIER_A_IDENTIFIERS` | new, psl-1-6 | `scripts/check-free-source.mjs:52` | Not an identifier, but a dependency. When psl-2-x renames Tier A entries, `check:free-source`'s token set changes with them, and the `orphaned` exclusion's evidence must be re-measured |

---

## Recommendation: REQUEST_CHANGES (review-fix: 7 items, ~small: 1 helper script + test + 6 package.json lines, 1 plan bullet, 2 spec/session record edits, 2 diagram edits, 4 comment edits; the diagram render is the main thread's)

The code side of Phase 1 is sound:
- every gate is green with matching counts and hashes;
- the free-only proof passes and the free bundle holds no Pro identifier;
- the global-sections flow survives the Add button, insertion between sections, save, reload and the free-site stub degradation;
- the priority contract and both guards are correct.

None of the REQUEST_CHANGES-or-BLOCK conditions in the review prompt holds, except two decision-and-record items that the default "fix the numbered list" carries:
- M3 is the one listed condition that applies: A1's Outcome cell claims more than its evidence.
- M2 is a maker decision (P3) implemented incompletely.

M1 needs a human choice, with a recommended default. The four Lows are records, diagrams and comments.

### Sign-off points for the human-decision gate

- **A1's status.** The reviewer recommends `Refined`, not `Confirmed`. The single-instance half (one React, contexts, sonner and query client) is fully supported by the manifest, the toast and the orphan-render evidence. The "Pro's suites catch split regressions" half has one counterexample, on the schema surface (psl-1-5 D1, caught by free's freshness test, not by a Pro suite). The suggested wording: "Refined: Option A keeps one React/context/sonner instance (confirmed); Pro's suites catch editor and runtime split regressions but not Pro's schema surface, which only free's schema-freshness gate covers." Phase 2 should watch three things:
  - every rename slice runs `npm run check:schema` and `lint:config` (and docs-site's copy, M1) besides both suites;
  - the version-guard predicate now has three copies to move together;
  - `check:free-source` inherits any Tier A rename.

  If the human keeps `Confirmed`, M3 still names D1 in the Outcome cell.
- **The free-only-stack e2e run.** psl-1-6 recorded it as unproven in Phase 1 (its `## A1 evidence` says so) and emitted `[psl-1-6 → psl-4-2]` at `session-006.md:111`. The reviewer confirms psl-4-2 as the owner. Its gate is the only task that produces a stack with no Pro plugin and no `docker/premium-site/`, so the Playwright run belongs beside its clone, `npm ci` and build. psl-4-2's task creation must add the run (`SITE=free`, `--project=spot-check-free`, with the premium stack absent), because its plan has none today.
- **Readiness for Phase 2.** No Phase 1.5 is needed. M1 to M3 and L1 to L4 are records, one small script guard, comments and diagrams. None touches the files Phase 2's first slices rename in a way that would conflict, as long as review-fix lands before psl-2-1 is dispatched (psl-2-1 already depends on this review). M2's guard script adds one more file for psl-2-1's inventory: it names no `sek` identifier.
