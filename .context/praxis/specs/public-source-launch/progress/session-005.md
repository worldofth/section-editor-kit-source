## Session 5 - 2026-11-24T18:44:50Z DEVIATION SESSION

### Task: psl-1-5 - Move Pro's TypeScript to pro/src/ with its own entry, Vite config, tsconfig, Vitest and CSS; free build defaults to free; collapse to one build profile (P1); delete the upsell (P2); Pro manifest keys
**Status**: passed
**Complexity**: 8hr -> actual: as estimated (one generator iteration, evaluator verdict pass at iteration 1)

Format followed: the deviation template (`documentation/deviation.md`). The runtime switch read the Deviations section of the one generator handoff (`generator-result-1.md`), which lists D1, so the mechanical rule sent this step to the deviation format.

### What was done

Pro's TypeScript now lives in `pro/src/` and Pro builds from its own Vite config as one module graph over `pro/src` and free's `src` (Option A). Forty tracked files moved with `git mv`, so history follows: the global-sections modules (register, tab, field, wrapper config, API client, orphan hook, psl-1-3's `globalSectionsExtension` helper, each with its test) and all 26 files of `src/admin/**`. Empty stub directories were removed. Pro reaches free through `@/` and Pro through `@pro/`, and free never imports `@pro` (a sweep over `src`, `vite.config.ts` and `vite-plugins` exits 1).

The layout, which psl-1-6 builds `check:free-source` on:

```
pro/
  tsconfig.json             extends ../tsconfig.app.json; paths @/* and @pro/*
  vite.config.ts            root = repo root; imports ../vite-plugins/shared-config
  src/
    main.tsx                index.css, then globalSections/register, then initSectionEditors()
    index.css               @import '../../src/index.css'; @source "."
    types.ts                FieldTypeExtensions augmentation; SectionDescentPath
    strings/globalSections.ts
    globalSections/         register, tab, field, config, API client, extension helper, orphan hook, their tests,
                            plus the new savedWrapper.test.tsx and wrapperLists.test.tsx
    admin/                  global-sections-list/, usage/ (UsageListPopup), mass-migration/,
                            section-usage-list/, sections-list/
```

Free's `src/main.tsx` is now `./index.css` then `initSectionEditors()`, and psl-1-4's temporary `import '@/globalSections/register'` and its comment are gone. `register.ts` lost its `__FEATURE_FIELD_GLOBAL_SECTION__` wrapper and registers unconditionally. Global-section strings (one tab label, 5 tab keys, 6 field keys) moved under their original key names to `pro/src/strings/globalSections.ts`, and `loadingEllipsis` stays in free because `ClipboardTab` still uses it.

**FieldType extension choice (the project plan's recorded unknown).** Declaration merging works and is what shipped. `src/types/index.ts` declares `CoreFieldType` (without `'global-section'`), an empty `interface FieldTypeExtensions {}` carrying an `eslint-disable-next-line @typescript-eslint/no-empty-object-type` that was verified necessary, `FieldType = CoreFieldType | keyof FieldTypeExtensions`, and a module-private `ExtensionFieldConfig` mapped type that feeds `SectionConfigField`. Pro augments it with `declare module '@/types/index' { interface FieldTypeExtensions { 'global-section': Record<never, never> } }` in `pro/src/types.ts`. The reason is that the merge types the discriminated union cleanly, and a mutant proved it: renaming Pro's key to `'probe-only'` made `tsc -p pro/tsconfig.json` fail with exit 2 at every `type: 'global-section'` literal, and the error listed `"probe-only"` inside the `SectionConfigField` union. In free the key set is empty, so `ExtensionFieldConfig` is `never` and the union is unchanged. The `@hidden` tag on `ExtensionFieldConfig` exists because ts-json-schema-generator failed on the mapped member (`TSJ-106 Cannot find discriminator keyword "type"`); the generator reads a hidden type as `never`, which is what produced D1.

**Build-profile collapse (P1).** `vite-plugins/feature-flags.ts` defaults to `build-profiles/free.yaml`, lost its `'global-sections'` group and its `writeBundle` (the `dist/feature-flags.json` emit, with the now-unused `resolveProfileName` and `writeFileSync`). `free.yaml` lost `global-sections: false` and its mapping comment, and `premium.yaml` was deleted. A new `vite-plugins/shared-config.ts` holds `sharedViteConfig(command)`, `manualChunks` and `sharedTestConfig` and names nothing Pro; free's `vite.config.ts` and `pro/vite.config.ts` both import it. The `isFreeBuild()` switch, `resolveOutDir()` and the four island inputs left free's config, and `pro/**` was added to free's `test.exclude`. The `define` defaults lost the two global-section constants and gained the missing `__FEATURE_GROUP_WORDPRESS_SHORTCODES__`, leaving 21 `__FEATURE_FIELD_*__`, 10 `__FEATURE_GROUP_*__` and `__FEATURE_LIVE_PREVIEW__`. `package.json` gained `type-check:pro` and `test:pro`, `build:free` became `npm run build`, and `build:premium` is `tsc -p pro/tsconfig.json --noEmit && vite build --config pro/vite.config.ts`.

**Upsell deletion (P2).** `src/components/GreyedOutTab.tsx` and its test and `src/strings/upsell.ts` were removed with `git rm`; the Tier A/B denylist entries for `GreyedOutTab` and `upsellStrings` in `check-package.mjs` stay as release-gate tokens. `globalSectionsApi.create()` and its two types (`GlobalSectionRow`, `CreateGlobalSectionInput`) were deleted with its four tests.

**Two new validation tokens.** `.context/praxis/config/commands.json` gained `test-pro` (`npm run test:pro --`) and `type-check-pro` (`npm run type-check:pro`), and `notes.build-profiles` and both packaging notes were rewritten. The task index's `meta.notes` already said psl-1-5 adds them, so no index note edit was made.

**Pro PHP and packagers.** Every `src/main.tsx` and `src/admin/...` manifest key became `pro/src/...`: one in `AssetLoader.php`, and four island keys plus four main keys in `AdminPages.php`; the preview key `src/preview/preview.ts` is unchanged and the built manifest confirms it. Both packagers dropped `dist/feature-flags.json` from `required`. `PRO_SOURCE_STATUS_PATHS` gained `pro`, and a new frozen `PRO_DISCOVERABLE_CONFIG_PATHSPECS` (`pro/vite.config.*`, `pro/tsconfig*.json`) joins the snapshot.

**Free tests that exercised Pro** now use a neutral fixture (handle `__probe_wrapper__`, list `__probeList`, a `text` reference field), and the Pro-specific originals moved to `pro/src/globalSections/savedWrapper.test.tsx` and `wrapperLists.test.tsx`.

**Bundle sweeps.** The source sweep over `src vite.config.ts vite-plugins build-profiles` for `globalSection|GlobalSection|global-section|__global_wrapper__|isPremiumActive|upsell|GreyedOutTab|__FEATURE_FIELD_GLOBAL_SECTION__|__FEATURE_GROUP_GLOBAL_SECTIONS__` exits 1 (zero hits), and the evaluator re-ran it. The free dist sweep (`rg -uu -g '!*.map'` for `__global_wrapper__|globalSectionsTabLabel|installProCta|massMigrationAdmin|globalSectionsList`) exits 1, and a wider sweep over the moved module names and `sek-mass-migration`/`sek-global-sections` also exits 1. The Pro dist positive control hit five files (`manifest.json`, `globalSectionsList-*.js`, `UsageListPopup-*.js`, `main-*.js`, `massMigrationAdmin-*.js`), so the sweep can see what it should.

**Single `vendor-react` chunk.** Pro's `manifest.json` holds 42 entries and exactly one vendor-react chunk, `_vendor-react-D9evxmuK.js`, imported by `pro/src/main.tsx` and by all four islands.

**Pro-only CSS class proof.** `.divide-y`, `.max-h-\[300px\]` and `.max-h-\[400px\]` (used only under `pro/src/admin`) count 0 in free's `main-6kuS8NaD.css` and 1 each in Pro's `main-UC53HLDg.css`, with the free class `.flex` at 6 in both (counted with `rg -o -F | wc -l`). A negative probe deleted `@source "."` from `pro/src/index.css` and rebuilt: Pro's CSS came out byte-identical in content hash to free's (`main-6kuS8NaD.css`) with the selectors at 0; the file was restored (`cmp` identical) and the rebuild returned `main-UC53HLDg.css`. The evaluator re-counted the same values.

**Browser results (agent-browser).** Premium editor loads and the modal tabs read Sections, Global Sections, Clipboard. A global section inserted at position 2 saved and read back as `[cta, __global_wrapper__ {reference.unique_id bdec56db...}, cta]`, and the reload kept the hidden input byte-identical. The live preview iframe rendered the global section's content and picked up a typed `cta-1` heading within about 3 s. All four islands mounted and fetched data (`sek-global-sections`, `sek-pro-section-usage`, `sek-config`, `sek-mass-migration`); their chunk hashes were unchanged (the deterministic-hash case, because the compiled JS is identical), so freshness was proven by each island's source map listing only `pro/src/admin/...` paths. On the free site the editor loads `main-DlaXrt3o.js`, the modal tabs are Sections and Clipboard only, and a Hero section round-trips through save and reload. The theme was switched from `starterkit` to `sage` for the run and restored; the evaluator confirmed `git status -- site/web/app/themes` is empty.

### Deviations from Plan

**Expected approach:**
Remove `'global-section'` from free's unions and let the existing gates stay green; the plan did not anticipate a schema consequence.

**Reality required:**
D1: free's three JSON schemas (`section`, `post-type`, `field-type`) were regenerated with `npm run generate:schema`, and each lost only its `global-section` variant (-90 lines each). `ConfigTransformerTest::test_every_schema_valid_field_key_survives_the_save_with_and_without_a_form_input` builds its variant list from the schema, so its expected form-less list was reduced to `['auto-uuid','migration-path','section-picker']`; the `'global-section'` entries in `configWithFormLessFieldsAndHandleReferences()` still cover that type's save path. The free PHP assertion count fell from psl-1-3's 8295 to 8280 for the same reason.

**Why the deviation:**
- Removing `'global-section'` from free's unions failed the schema-freshness Vitest test (`scripts/lint-config.test.ts`), and the generator also could not process the new mapped extension member until `ExtensionFieldConfig` carried `@hidden`. Regeneration is the repo's invariant (lesson `schema-generation-invariant`), and a failing gate is never out of scope.
- The user-visible effect: a theme YAML using `type: global-section` no longer validates against free's shipped schema, which touches VS Code YAML validation, `sek` CLI `add-section`, and `npm run lint:config` if a linted theme ever used the type (none does; `lint:config` and `lint:config:field-types` pass). The docs-site copy `docs-site/src/lib/field-reference/section.schema.json` still lists `global-section`, and was not touched.

**What assumption was wrong:**
That a type could leave free's `FieldType` union without leaving free's schema surface; the schemas are generated from that union, so they follow it.

**What this teaches us:**
- A shipped schema is a second consumer of the TypeScript union, so moving a type between trees moves schema coverage with it.
- The empty-interface merge pattern keeps the TypeScript side clean but needs a separate decision for the schema side.

**Impact on remaining tasks:**
psl-1-6 and psl-1-review decide between a Pro-side schema extension and accepting the loss, and refresh the docs-site copy in the same pass (see the notes below). The evaluator classed D1 as non-blocking (pre_approved: false, budget_counted: true, recorded as the generator reported it).

### Disposition Shifts

**Reinforced patterns:**
- One shared config module (`shared-config.ts`) used by both Vite configs kept the aliases as the only per-tree difference, with no copy drift.
- Mutant-proven type design: the `'probe-only'` rename shows the discriminated union really depends on Pro's key.

**Challenged patterns:**
- "The generator output is the schema source, so a union change is schema-neutral" does not hold when the union shrinks.

**New patterns emerged:**
- A negative probe on a build-input line (`@source "."`) is the proof that a CSS input set is what the toolchain reads, not the positive count alone.
- Island chunks can be byte-identical across a source move, so freshness has to be proven from source-map `sources` paths when the hash does not change.

### Validations
- Type-check: PASS (`npm run type-check` exit 0; `npm run type-check:pro` exit 0)
- Lint: PASS (`npm run lint` exit 0, covers `pro/`)
- Tests: PASS (free 132 files, 2356 tests; Pro 17 files, 163 tests; PHP free 872 tests / 8280 assertions / 1 pre-existing skip; Pro PHP 342 tests / 1736 assertions)
- Build: PASS (`build:free` exit 0; `build:premium` exit 0)
- Release gates: PASS (`release:free` and `release:pro` exit 0, every rule passed)
- Browser: PASS (editor, islands, preview on premium; editor round trip on free)

Evaluator verdict: pass at iteration 1, no counted iterate, so `failure_count` stays 0. Its one finding is D1, non-blocking.

### Issues encountered and fixed

- Schema freshness failed after the union change: the generated schemas still described `global-section`. It happened because the schemas follow the union. Fixed by regeneration (D1), including the PHP schema-variant test it implied.
- `ts-json-schema-generator` raised `TSJ-106 Cannot find discriminator keyword "type"` on the mapped extension member. Fixed by tagging `ExtensionFieldConfig` `@hidden`, which the generator reads as `never`.
- The empty `FieldTypeExtensions` interface failed lint (`no-empty-object-type`). Fixed with a targeted `eslint-disable-next-line`; removing it gives a lint error, so it is required. This is an in-scope fix, not a deviation.

### A1 evidence (psl-1-5 share)

Spec AVL command and result (`rg -n 'Assumption Validation Log' .context/praxis/specs/public-source-launch/spec.md`):

```
88:### Assumption Validation Log
```

The audited log is this spec's own (`public-source-launch`), rows A1 to A8. A1 reads "Option A keeps one React/context instance; Pro's suites catch split regressions" and is at `Pending`. Its evidence lands across psl-1-5 and psl-1-6 (the split-evidence-across-tasks facet of lesson `flip-avl-row-at-validating-phase-not-closure`), and psl-1-6 is the flip point. This task's share:

- One `vendor-react` chunk: Pro's manifest holds exactly one, `_vendor-react-D9evxmuK.js`, imported by `pro/src/main.tsx` and by all four admin islands, so Pro's entry and islands share one React instance.
- Pro's suites are green after the split: `npm run test:pro -- --run` is 17 files and 163 tests, `npm run type-check:pro` exits 0, and the full free suite (132 files, 2356 tests) still passes with `pro/**` excluded. The mutant (a renamed extension key) fails Pro's type-check, so the suite does catch a split regression of that kind.
- Browser checks across editor, islands and preview passed on the premium site (the global-section tab, an insert at position 2 with save and reload, all four islands fetching, the live preview rendering the global section and a typed edit) and on the free site (editor loads, no Global Sections tab, a Hero round-trips).

A1 stays `Pending` and was left as found; `git diff -- spec.md` is empty for this task, and no AVL edit is narrated. A2 to A8 are out of this task's scope (A2 is the free build's reproducibility from the export, which psl-1-5 does not exercise; the rest belong to later phases) and stay `Pending`.

### Coordination Notes

Disposition of the notes found by `rg -n 'COORDINATION-NOTE \((open|closed)' progress spec.md`: four lines, three closed as found (session-001:95, session-002:64, session-004:142, all re-read and left untouched) and one open (session-004:146, addressed to psl-1-review). The inbound sweep `rg -n -F '→ psl-1-5]' progress spec.md` returned zero hits, so nothing was addressed to this task and nothing is flipped. The one open note is re-carried below with its description reproduced; its named files carry the described drift (the three diagram files exist and their changelogs say the render was not run).

COORDINATION-NOTE (closed: psl-1-review, from psl-1-4): [psl-1-4, re-carried → psl-1-review] .context/praxis/diagrams/architecture/overall-architecture.md, reconciliation-flow.md, field-type-addition-surface.md — four diagrams were edited directly and the Mermaid render was not run (deferred: the auto-mode classifier denies the mermaid-cli runner to dispatched steps); the maker runs `npx --yes @mermaid-js/mermaid-cli -i <path> -o <scratch>/<name>.svg` for each and reports the exit codes
COORDINATION-NOTE (closed: psl-1-review, from psl-1-5): [psl-1-5 → psl-1-review] .context/praxis/diagrams/architecture/overall-architecture.md, field-type-addition-surface.md, release-pipeline.md — three Mermaid diagrams were edited directly (island entry paths, Pro entry, shared build, P_BUILD and P_SNAPSTART labels) and the render was not run (deferred: the auto-mode classifier denies the mermaid-cli runner to dispatched steps); the maker runs `npx --yes @mermaid-js/mermaid-cli -i <path> -o <scratch>/<name>.svg` for each and reports the exit codes; field-type-coverage.md has no Mermaid fence
COORDINATION-NOTE (closed: psl-1-6, from psl-1-5): [psl-1-5 → psl-1-6] vite.config.ts, tsconfig.node.json, scripts/package-pro.mjs — free's tree now names `pro/` in three config places (`vite.config.ts` test.exclude `'pro/**'` and its comment, `tsconfig.node.json` include `pro/vite.config.ts`, and `scripts/package-pro.mjs` which is a Pro script); `tsc` ignores the missing `pro/vite.config.ts` include (probed, exit 0) and `eslint .` lints `pro/**` from the root config, so `check:free-source` and the scratch-copy free-only proof must account for these (deferred: the free-only checkout proof and the `check:free-source` gate are psl-1-6's scope)
COORDINATION-NOTE (closed: psl-1-review, from psl-1-5): [psl-1-5 → psl-1-review] site/web/app/plugins/section-editor-kit/schemas/*.schema.json and docs-site/src/lib/field-reference/section.schema.json — D1: free's shipped schemas no longer describe `type: global-section`, so Pro-authored theme YAML using it fails VS Code and `sek` CLI validation, and the docs-site copied field-reference schema still lists the type (deferred: choosing between a Pro-side schema extension and accepting the loss is a decision outside this refactor, and docs-site is a nested repo this task did not touch) — closed by psl-1-review M1: the free-schema loss is accepted with no Pro-side schema extension (the maker's decision, human-decision-result-1.md), free's schemas stay without `global-section` as D4 requires, and the docs-site copy refresh plus `npm run generate:field-reference` is now a psl-5-1 bullet in project-plan.md, which the review's documentation step carries as a note to psl-5-1
COORDINATION-NOTE (closed: psl-1-review, from psl-1-5): [psl-1-5 → psl-1-review] .context/praxis/templates/evaluator — the evaluator template's note that "npm run build only rebuilds premium" is now false: a bare `npm run build` is the free build (commands.json notes.build-profiles says so) (deferred: praxis templates are outside this task's edit scope) — closed by psl-1-review Section 3 Rec 1: `templates/evaluator/prompt.md` § Bundle Freshness Check now says `npm run build` is the free build and `build:premium` writes Pro's dist, with both builds required before a browser scenario on a free diff; the Build Invariants and Deletion-Completeness sweeps now use `rg -uu` over the `section-editor-kit` and `section-editor-kit-pro` dist paths, plus a Pro-export leak line with the Pro dist as positive control

### Lessons Applied

`refactors-replace` — No dual path survives. `isFreeBuild()`, `resolveOutDir()`, the island inputs in free's config, the flag gate in `register.ts`, `writeBundle`, `premium.yaml`, the upsell files and the dead `create()` are deleted, not kept behind a switch. The source sweep and the `@pro` sweep both exit 1 (generator gates 5; evaluator re-ran both).

`predecessor-scaffolding-cleanup-at-contract-shift` — psl-1-4's temporary `import '@/globalSections/register'` and its comment are gone from `src/main.tsx`, the "Temporary (psl-1-4)" docblock in `register.ts` was replaced, and psl-3's `feature-flags.json` producer, both packagers' `required` entries and the fixture in `check-package-pro.test.ts` were removed together.

`build-input-set-is-what-the-toolchain-reads` — Pro's stylesheet carries its own `@source "."`; the negative probe produced exactly free's CSS with the Pro-only selectors at 0, and the restored build has them at 1. `PRO_SOURCE_STATUS_PATHS` gained `pro` and `PRO_DISCOVERABLE_CONFIG_PATHSPECS` names Pro's config globs.

`feature-flag-constants-live-in-two-places` — the missing `__FEATURE_GROUP_WORDPRESS_SHORTCODES__` was added to the `define` defaults in `shared-config.ts` and the two global-section constants were removed from both places; `feature-flags.test.ts` pins the exact constant set (32 names), and the evaluator's `diff` of the sorted names between `.d.ts` and the Vite configs was identical.

`bundle-rebuild-precondition-for-typescript-regressions` — both bundles were rebuilt before the browser run and the page script tags were confirmed (`main-8zTo6zdq.js` premium, `main-DlaXrt3o.js` free). Island hashes were byte-identical (the deterministic-hash sub-case), so freshness was proven from source-map `sources` paths; both bundle sweeps exclude `*.map`.

`ts-export-visibility-discipline` — Pro-only types were enumerated by consumer across every free export (a script over 286 exported symbols), and only `SectionDescentPath` was Pro-only, so it moved. No free export was narrowed; the evaluator's `git diff` read found `export` removals only on moved files.

`handoff-runtime-read` — the generator read psl-1-4's, psl-1-3's and psl-1-2's `generator-result-1.md` and located manifest keys by identifier, not by the prompt's line numbers.

`test-failures-never-out-of-scope` — the schema-freshness failure caused by the type change was fixed in scope by regeneration (D1) along with the PHP test it implied, and every gate finished green. The universal lesson `schema-generation-invariant` was also load-bearing (the schemas were regenerated, never hand-edited).

### Diagrams

All four listed diagrams were evaluated: `overall-architecture.md` (minor updates: island entry paths, Pro entry, orphan hook home, flag removal, changelog), `field-type-addition-surface.md` (minor updates: Step 1 extension route, Step 3 registering module home, Step 4 single profile, Step 6 schema note, changelog), `field-type-coverage.md` (minor updates: the union count sentence, the registered-types paragraph, changelog), and `release-pipeline.md` (minor updates: `P_BUILD` and `P_SNAPSTART` labels, the Pro pipeline key point, `updated:` and `tasks:` frontmatter, changelog). Each edit was additive or a wording change with no node or edge added or removed, so none was flagged `outdated`. I read the fence diffs for balanced brackets, parentheses and quotes and for lexer-breakers (no literal `;`, raw `<`/`>` or `/` in `Note` blocks); the Mermaid render is the maker's to run, and the notes above carry it to psl-1-review.

### Next action
- psl-1-6: make the free toolchain tolerate an absent Pro, add the scratch-copy free-only proof and `check:free-source`, and flip A1 using this session's evidence share.
- psl-1-review follows psl-1-6 and takes the diagram renders and D1's schema decision.

---
