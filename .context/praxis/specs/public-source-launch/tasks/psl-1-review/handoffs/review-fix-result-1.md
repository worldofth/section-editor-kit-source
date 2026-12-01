---
task_id: psl-1-review
step: review-fix
iteration: 1
timestamp: 2026-11-24T21:10:00Z
status: complete
path: inline
---

# Review Fix: Phase 1 (Source split)

Scope came from `handoffs/human-decision-result-1.md`, which was authoritative: fix all code findings, approve all lessons, approve all templates. Steps 1 and 2 of the template were skipped. Everything was fixed inline. No tasks or sub-phase were created, and no Phase 1.5 is needed (Phase 2 readiness confirmed). Per this task's pipeline, the review-flavoured progress session is written by the documentation step that runs next. This handoff is the review-fix record.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| M1: psl-1-5 D1 schema consequence undecided; the docs-site copy breaks its byte-identical contract | Medium | Fixed | (a) Decision recorded: the free-schema loss is accepted, with no Pro-side schema extension. (b) Added a bullet to `project-plan.md` psl-5-1, after the trace bullet: refresh `docs-site/src/lib/field-reference/section.schema.json` from free's committed schema, then `npm run generate:field-reference`. The bullet is verified: the script exists in `docs-site/package.json:11`, `global-sections-authoring.mdx` exists, and the copy has 1 `global-section` hit while the free schema has 0. (c) Flipped `session-006.md:114` and `session-005.md:126` to `(closed: psl-1-review, from psl-1-5)` with the body verbatim and a closure clause. The documentation step still has to emit `COORDINATION-NOTE (open): [psl-1-review → psl-5-1]`, which names the docs-site copy. |
| M2: P3 incomplete; the Pro npm scripts fail raw in a free-only checkout | Medium | Fixed | New guard `scripts/if-pro.mjs`. Pro counts as present when both `pro/vite.config.ts` and the Pro plugin main file exist (the same file as `isProPluginPresent`). When Pro is present, the command runs through the shell exactly as before, npm's extra args are shell-quoted and appended, and the exit code passes through. When Pro is absent, the guard prints one line, `[<script>] Pro not present (pro/ or the Pro plugin is missing): skipping`. It then exits 0 for `test:pro` and `type-check:pro` (line on stdout) and 2 for `build:premium`, `package:pro`, `check:package-pro` and `release:pro` (line on stderr). A bad argument or a spawn failure exits 2 (`[if-pro] could not run: …`). All six `package.json` scripts are wired through it with `--skip-exit=<0\|2> '<original command>'`. New `scripts/if-pro.test.ts` has 19 tests covering each branch: absent with skip 0, absent with skip 2, each single signal still counting as absent, present with exit 0 passed through, non-zero passed through, `&&` chains, quoted extra args, four bad-argument cases, and the package.json wiring for all six scripts plus a no-other-script check. Five mutants (`every`→`some`, skip→0, stderr→stdout, unquoted extras, status→0) each failed the suite, and the file was restored and confirmed with `cmp`. `commands.json` `notes.free-only-checkout` now names the guard, the six scripts and their exit codes, and no longer claims that every step "passes silently". `notes.build-profiles` notes that `build:premium` runs through the guard. |
| M3: A1's Outcome overstates its evidence | Medium | Fixed | `spec.md` A1 row only. Current Status `Confirmed` → `Refined`. Validated When now reads `Phase 1 (psl-1-5, psl-1-6; refined at psl-1-review)`. Outcome now opens with the human's wording ("Refined: Option A keeps one React/context/sonner instance (confirmed); Pro's suites catch editor and runtime split regressions but not Pro's schema surface, which only free's schema-freshness gate covers."), followed by the counterexample: psl-1-5 D1 was caught by free's schema-freshness test (`scripts/lint-config.test.ts`, `describe('schema freshness')`), not by a Pro suite. The existing limits clause is kept. The row stays terminal. The documentation step quotes the diff with `git diff -- .context/praxis/specs/public-source-launch/spec.md`. |
| L1: Mermaid renders never run | Low | Left to the orchestrator (as instructed) | Fence diffs are recorded below. The five render notes stay `(open)` for the orchestrator to flip after the renders: `session-006.md:112`, `:113`, `session-004.md:146`, `session-005.md:123`, `:124`. |
| L2: stale diagram nodes | Low | Fixed | `overall-architecture.md`: deleted the `:45` FeatureFlagsProvider TODO; removed the `CC_USAGE_BTN` node, its edge to `USAGE_DLG` and its entry in the `island` class list; reworded the UsageListPopup key point to the three live call sites, all Pro admin islands: RowActions, SectionUsageList, and the config-page `SectionsListUsageButton`. I verified the call sites with `rg -l UsageListPopup pro/src src`. The key point says ComponentCard's button went in `05f88dae` (ifm-7.5-5). `field-type-addition-surface.md`: changed node `S4_yes` item (b), Step 4 item 2, and the cross-reference line for lesson `feature-flag-constants-live-in-two-places` (a third stale mention the review did not list) from the `vite.config.ts` define block to `vite-plugins/shared-config.ts` `FEATURE_FLAG_DEFAULTS`. A sweep of the four fenced diagrams for Phase-1-deleted identifiers (`isPremiumActive`, `FeatureFlagsProvider`, `GreyedOutTab`, `featureFlagsUrl`, `isPremiumPluginActive`, `getPremiumFieldTypesDirectory`, `getGlobalContentTypeConfig`, `premium.yaml`, `CC_USAGE_BTN`) now finds only changelog `reason:` lines and one historical "`premium.yaml` was deleted in psl-1-5" sentence. The `updated` date and changelog entries are left to the documentation step's `/mermaid-diagram update`. |
| L3: stale "premium" wording in free comments | Low | Fixed | `AdminPages.php` collision comment now says "extension file … from a directory registered through the extension registry … An extension overrides free … extension vs free by directory". The `Strings.php` translators comment item 3 now reads "extension field-type file path". `useRegisteredShortcodes.ts` now says "the free plugin's GET /sek/v1/shortcodes/registered endpoint (RestController, ported to free in skt-1-3; first registered by wpi-6-2)"; I verified this against `RestController.php:17,153-167`. `src/main.tsx` now says free's entry registers nothing, that an extension's entry (Pro's `pro/src/main.tsx`) imports its register modules above its own `initSectionEditors()` call, and that ES module order makes registration happen before reconcile. |
| L4: session-003 misstates the meta key and A1 | Low | Fixed | `session-003.md:84` and `:96`: `_sekeditor_data` → `_sek_data`. `:100`: the A1 sentence now reads "A1's evidence lands in psl-1-5 and psl-1-6; this task leaves it `Pending`." |

### L1 fence diffs (for the orchestrator's render)

The four fenced diagrams to render are `overall-architecture.md`, `reconciliation-flow.md`, `field-type-addition-surface.md` and `release-pipeline.md`. This review-fix changed fences in two of them:

`overall-architecture.md` (only removals, no new label text):
```
-    CC_USAGE_BTN["ComponentCard BarChart button<br/><em>(regular sections, in editor)</em><br/>gated on isPremiumActive<br/>&amp;&amp; handle !== __global_wrapper__"]
-    CC_USAGE_BTN --> USAGE_DLG
-    class ESM_FILTER,ISLAND_ENTRY,ISLAND_ENTRY_2,MOUNT_ISLANDS,MOUNT_USAGE,ROW_ACTIONS,SECTION_USAGE_LIST,CC_USAGE_BTN,DELETE_DLG,USAGE_DLG,PRO_REST island
+    class ESM_FILTER,ISLAND_ENTRY,ISLAND_ENTRY_2,MOUNT_ISLANDS,MOUNT_USAGE,ROW_ACTIONS,SECTION_USAGE_LIST,DELETE_DLG,USAGE_DLG,PRO_REST island
```
(The `:45` TODO is an HTML comment outside the fence. The key-point edit is prose outside the fence.)

`field-type-addition-surface.md` (one line inside the double-quoted `S4_yes` label; no `;`, `<`, `>` or new `/` outside the existing path text):
```
-(b) vite.config.ts define block — runtime replacement + Vitest injection
+(b) vite-plugins/shared-config.ts FEATURE_FLAG_DEFAULTS — define defaults for dev + Vitest
```
Render command per diagram: `npx --yes @mermaid-js/mermaid-cli -i <path> -o <scratch>/<name>.svg`.

## Deferred Findings

| Finding | Severity | Reason |
|---|---|---|
| L1 renders and the five note flips | Low | Orchestrator-owned by instruction: the classifier denies mermaid-cli in dispatched steps. |

## Sign-off answers (recorded for the documentation step)

- **A1:** `Refined`, applied in `spec.md` with M3.
- **Free-only-stack e2e:** psl-4-2 is confirmed as owner (record only). `[psl-1-6 → psl-4-2]` at `session-006.md:111` stays open as emitted.
- **Phase 2 readiness:** confirmed. No Phase 1.5, and psl-2-1 may start once this lands. Inventory note for psl-2-1: `scripts/if-pro.mjs` names the Pro plugin path `site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php` (a file and directory name, allowlisted under D5) and no other `sek` identifier.

## Lesson Changes Applied

All in `.context/praxis/lessons/`. `total_lessons` is unchanged at 110, and there is no new lesson.
1. **`wp-cross-plugin-hook-contract`** (weight stays 3): the index summary is replaced with the review's text, keeping the constructor-injection and edit-order facets unchanged. In the detail file:
   - piece 1 is rewritten as "Priority hierarchy 4/5/10/20": the priority-4 closure calls the static `registerExtensionListener()`, `register()` stays at 10, and the psl-1-2 and pa-1 origins are kept along with why 5 matters;
   - piece 3's last bullet now names the 4/5/10 windows;
   - the duplicate-predicate paragraph now has three copies (4, 10 and 20), names psl-1-2, and says to move all three in one edit;
   - the how-to-verify bullets now say 4/5/10/20 and three predicate copies;
   - the integration-test bullet is replaced by the production-order test (`test_production_load_order_populates_the_published_registry`, with a mutant moving the listener back to 10) and names pa-1-6's hand-fired test as the shape that cannot see order;
   - there is a new "Editor-data filter facet" paragraph: keyed-record filter, per-callback `array_merge`, `(object)` cast, `sek/editor_extensions` and `SEKPro\EditorExtensions::filter()`.
2. **`spec-assumption-verification`** (weight stays 4): a new `### Behaviour-premise verification` sub-pattern in the detail file covers origin, applies-to and how-to-verify, plus an appended clause in the index summary.
3. **`detector-must-not-contain-its-own-token`** (weight stays 3): a new token-list-reuse facet paragraph in the detail file uses `EXCLUDED_TOKENS` with its measured evidence and says a Tier A rename re-opens the measurement. The index summary has the matching clause appended.
4. **`schema-generation-invariant`** (weight stays 4): a new type-move facet in the detail file covers psl-1-5 D1 and names its consumers: IDE validation, the CLI, `ConfigTransformerTest`'s guard and docs-site's copy. The index summary has the matching clause appended.
5. **`one-mutant-per-asserted-attribute`**: weight 4 → 5 in `index.yaml`. The summary and the detail file's Validation now record psl-1-2, psl-1-4 and psl-1-6.
6. There is no new lesson for module-load registration (approved as no change).

`index.yaml` parses with `yaml.safe_load`: 110 entries, `total_lessons: 110`.

## Template Catalogue Changes Applied

- **Rec 1** (`templates/evaluator/prompt.md`):
  - (a) The Bundle Freshness note is replaced: `npm run build` is the free build, `build:premium` writes Pro's dist (through `scripts/if-pro.mjs`), both builds run before a browser scenario on a free diff, and a Pro-only diff needs only `build:premium`.
  - (b) The Build Invariants and Deletion-Completeness blocks now use `rg -uu -g '!*.map' -l -F -- "$sym" site/web/app/plugins/section-editor-kit[-pro]/dist/assets`, with the hazard-4 and unminified-comment reasons. The stale `wp-component-editor` paths and `grep -l` are gone (`rg` finds 0 left).
  - (c) A new Pro-export leak line uses `rg -o -N --no-filename -g '!*.test.*' '^export … ([A-Za-z0-9_]+)' -r '$1' pro/src | sort -u`, minus `resolve`, with the Pro dist as positive control. I proved it live: 32 symbols, 0 free-dist hits, 23 Pro-dist hits. I added `--no-filename` and `sort -u` to the review's sketch, because without them each line carries its file path.
  - The section map is refreshed in the same edit: 63 entries re-derived, 49 line ranges moved.
  - Notes `session-006.md:115` and `session-005.md:127` are flipped to `(closed: psl-1-review, from psl-1-5)`.
- **Rec 2** (`.frameworks/praxis/routes/create-next-tasks/SKILL.md` Step R1 item 7): "behaviour premises" is added as a fact class after tool behaviours, with the `rg` trace, the `FALSE`-row rule and the restate fix, plus the `commands.json` key-path sentence.
- **Rec 3** (`templates/documentation/standard.md`, runtime-switch paragraph): a ranged-read hint for `deviation.md`. I wrote it as `offset 1 limit 386`, then `offset 387`, the Step 4 / Step 5 heading boundary in `deviation.md`'s own section map. The review's 380/381 split falls inside Step 4, and the map does not show it.
- **Rec 4** (`templates/generator/refactor.md` § Interface-Extension Pre-Sweep): a new "Generated-artefact consumers of a type" paragraph. The generator roots are named as they appear in `scripts/generate-schema.js:9-11` (`SectionConfig`, `PostTypeConfig`, `FieldTypeConfig`) "and every type they reach, such as `SectionConfigField` and the `FieldType` union". The paragraph points to lesson `schema-generation-invariant` (type-move facet).
- **Rec 5** (`templates/documentation/standard.md` Step 4): new item 3, a diagram sweep for identifiers the task deleted or renamed. A hit is at least a minor update, made in place. Each diagram's `/mermaid-diagram update` result is recorded, along with 'render left to the main thread', and there is one render note per phase review: an existing open note to the same review is extended in the session, not re-emitted. **For consistency I mirrored the same item 3 into `templates/documentation/deviation.md` Step 5**: deviation.md is "this template plus the deviation recording steps", and psl-1-4 and psl-1-5, the tasks behind L1 and L2, used the deviation format. I refreshed deviation.md's section map (17 entries, 9 ranges moved). The Step 4 / Step 5 boundary is still 386/387, so Rec 3's hint holds.
- **Rec 6** (`commands.json` → `browser-testing.click-hang`): `recipe` covers `timeout 30`, `snapshot -i` before every click, the `[data-slot=dialog-content]` scope (verified at `src/components/ui/dialog.tsx:63`), and close plus fresh login. `global-section-delete` and `origin` complete the key. **Wording hedged:** psl-1-4's generator reflection observed a native confirm after Delete on Pro's Global Sections list, but `rg` finds no `confirm(` in `pro/src` or the Pro plugin (`RowActions` uses a Radix dialog). The key therefore states the observation and "source not traced", not a code fact.
- **Rec 7** (`commands.json` → `classic-theme-testing.global-section-seed`):
  - `theme-gate`: only `sage` ships `config/post-types/global.yaml`, verified;
  - `create`: the POST `/sek/v1/global-sections` call or the `sek-global-sections-edit&action=create` screen, plus re-filling Name;
  - `wrapper-envelope`: the shape is verified against `review-readback-free-stub-seeded.json`, written with `wp eval-file` plus `update_post_meta(... wp_slash($json))`;
  - `origin`.
  - `commands.json` parses as JSON.
- **Rec 8** (`templates/composition-diagram.md` § `generator/three-outcome-categorisation-context.md` Examples): a psl-1-1 example on a `react-component.md` backbone (verified in `psl-1-1/manifest.yaml:5` and `generator/insertion-point-diagnostic.md`).
- **Composition diagram sync:** reviewed. Beyond Rec 8's example there is no structural change. No template file was created, renamed or removed. No template's purpose changed materially: `refactor.md`, `standard.md`, `deviation.md` and `evaluator/prompt.md` gained guidance within their existing scope. The Template Reference list is unchanged.

## Validation

Every gate was run sequentially from the repo root, with exit codes read per command. All are green.

| Check | Result |
|---|---|
| `make up SITE=free` / `make up SITE=premium` | 0 / 0 |
| `make isAccessible SITE=free` / `SITE=premium` | HTTP 200 / HTTP 200 |
| `make test` (run twice, before and after the `.pot` regeneration) | 0. Free `Tests: 872, Assertions: 8280, Skipped: 1`; Pro `OK (342 tests, 1736 assertions)` |
| `make check-pot` | **first run exit 2 (STALE free `.pot`)**; after `make make-pot`, 0, with both `.pot` files up to date. The review expected the gate to stay green on the grounds that it compares msgid sets. It does not: `make check-pot` is a byte `diff -q` of a fresh regeneration, so L3's `#.` translators-comment edit changed one line. I regenerated rather than passing it through (lesson `schema-generation-invariant`). The only `.pot` diff is `#. translators: … 3: premium plugin field-type file path.` → `… 3: extension field-type file path.` |
| `npm run type-check` / `npm run lint` | 0 / 0 |
| `npm run test -- --run` | 0: 134 files, 2415 tests (the review's 133/2396 plus `if-pro.test.ts`, 19 tests) |
| `npm run type-check:pro` / `npm run test:pro -- --run` | 0 / 0: 17 files, 163 tests (both through the guard, Pro present) |
| `npm run check:free-source` | 0: `clean: 277 files scanned, 0 hits` |
| `npm run lint:config:field-types` / `npm run check:docs-links` | 0 / 0 |
| `npm run build:free` | 0: `main-DlaXrt3o.js`, `main-6kuS8NaD.css`, identical to the review (comment-only `src/` edits do not reach the bundle) |
| `npm run build:premium` | 0: `main-8zTo6zdq.js`, `main-UC53HLDg.css`, one `vendor-react-D9evxmuK.js`, identical to the review |
| `npm run release:free` | 0: `OK: every rule passed`, no BYPASSED. The sha256 moved from `fb363857…` to `80c03665bd5b9d8502e8666747719ce53a6d26916c30086b8040a906ce4bea2d`, which is expected: the shipped free PHP (`AdminPages.php`, `Strings.php` comments) and `.pot` changed. There is a dirty-tree WARNING (uncommitted inputs, expected before the orchestrator's commit). |
| `npm run release:pro` (after release:free) | 0: through the guard, `OK: every rule passed`, no BYPASSED, sha256 `f118f6a3e99019fbf7fe7f89e251a0c545bfacfe6d7b0cb06503cca907f025fb`, unchanged from the review |
| Playwright `spot-check-premium --output test-results/psl-1-review-fix-premium` | 0: 33 passed |
| Playwright `spot-check-free --output test-results/psl-1-review-fix-free` (after premium) | 0: 25 passed, 2 skipped (designed). `site/web/app/mu-plugins/` and the themes are clean afterwards |
| psl-1-6 free-only scratch proof, re-run (script `scratchpad/scratch-proof.sh`; scratch `realpath` outside the repo, `OUTSIDE_OK`) | `pro/`, the Pro plugin, `docker/premium-site/` and the free `dist/` were deleted and confirmed absent. Every free command exited 0: build (`main-DlaXrt3o.js`), `tsc -b --force --noEmit`, lint, `test -- --run` (134 files, 2414 passed and 1 skipped), `check:free-source` 277/0, `lint:config:field-types` (skip line), `playwright test --list --project=spot-check-free` (27 tests in 9 files), and `export-docs-links --check` (skip line). **M2 probes:** `test:pro` 0, `type-check:pro` 0, `build:premium` 2, `package:pro` 2, `check:package-pro` 2 and `release:pro` 2. Each printed exactly one `[<script>] Pro not present (pro/ or the Pro plugin is missing): skipping` line and nothing else. Dist sweep: 97 tokens (82 from `CHECKED_TIER_A` + `ADDED_TOKENS`, plus the Pro export symbols minus `resolve`) over the scratch free dist gave rc 1 (0 hits); the positive control on the real Pro dist hit 10 files. Afterwards the real-tree `npx tsc -b --force --noEmit` gave 0, `git status --porcelain` was unchanged, and the scratch was removed (`test -e` false). |
| `git status --porcelain` | Only intended edits: the 26 modified files listed below plus the new `scripts/if-pro.mjs` and `scripts/if-pro.test.ts`. The pre-existing untracked review artefacts are unchanged. `tasks/psl-1-review/handoffs/index.yaml` was already modified before this step. |

Closure-gate rule (post-closure-audit runtime source change): option (a) applied. I re-ran the full gate set the review ran: JS gates, both builds, both PHP suites, check-pot, both releases, both Playwright projects and the scratch proof. The agent-browser flows were not re-run: both bundles kept byte-identical content-hashed names, so the browser runs the same JS the review exercised, and the PHP changes are comment-only.

## Files changed

- Code and tooling:
  - `scripts/if-pro.mjs` (new)
  - `scripts/if-pro.test.ts` (new)
  - `package.json` (six scripts)
  - `src/main.tsx`, `src/hooks/useRegisteredShortcodes.ts` (comments)
  - `site/web/app/plugins/section-editor-kit/includes/AdminPages.php`, `includes/Strings.php` (comments)
  - `site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot` (regenerated)
- Records:
  - `.context/praxis/config/commands.json`
  - `.context/praxis/specs/public-source-launch/{spec.md, project-plan.md, progress/session-003.md, session-005.md, session-006.md}`
  - `.context/praxis/diagrams/architecture/{overall-architecture.md, field-type-addition-surface.md}`
- Lessons: `.context/praxis/lessons/{index.yaml, wp-cross-plugin-hook-contract.md, spec-assumption-verification.md, detector-must-not-contain-its-own-token.md, schema-generation-invariant.md, one-mutant-per-asserted-attribute.md}`.
- Templates:
  - `.context/praxis/templates/{evaluator/prompt.md, documentation/standard.md, documentation/deviation.md, generator/refactor.md, composition-diagram.md}`
  - `.frameworks/praxis/routes/create-next-tasks/SKILL.md`

## Coordination notes

- Closed in place, body verbatim: `session-006.md:114`, `session-005.md:126` (M1) and `session-006.md:115`, `session-005.md:127` (Rec 1). Count with `rg -n '^COORDINATION-NOTE \(closed: psl-1-review' progress` = 4, equal to the copies flipped.
- Left open for the orchestrator (L1 renders): `session-006.md:112`, `:113`, `session-004.md:146`, `session-005.md:123`, `:124`.
- Re-carry (documentation step): `session-006.md:111` `[psl-1-6 → psl-4-2]` and `:116` `[psl-1-6 → psl-4-1]`.
- New, for the documentation step to emit: `[psl-1-review → psl-5-1]` for `docs-site/src/lib/field-reference/section.schema.json`. The copy still lists `global-section`; psl-5-1 refreshes it per the new plan bullet.

## Recommendation

Proceed to the documentation step, then the orchestrator's L1 Mermaid renders and the five note flips. A re-review is not needed: every item is records, a small guard with its own tests, comments and diagrams, and the full gate set is green.

## Orchestrator addendum: L1 Mermaid renders (main thread)

Run after review-fix returned, with `npx --yes @mermaid-js/mermaid-cli -i <diagram> -o <scratch>/<name>.svg`:

| Diagram | Exit |
|---|---|
| `overall-architecture.md` | 1 on first run, then 0 after the fix below |
| `reconciliation-flow.md` | 0 (4 charts) |
| `field-type-addition-surface.md` | 0 |
| `release-pipeline.md` | 0 |

`overall-architecture.md` failed with `Parse error on line 22 … got 'STR'` at node `ESM_FILTER` (`injects type=\"module\"`). The failure **predates Phase 1**: `git show 9153999b:` of the file fails the same way. The escaped quote dates from pa-9/pa-9.5 (`8680480b`, `772a4843`). Fixed in place on line 82 by replacing `\"module\"` with the Mermaid entity form `#quot;module#quot;`. That is a one-token label change with no node or edge change, and the re-render exits 0.

L1 notes flipped in place to `(closed: psl-1-review, from <origin>)`: `session-006.md:112` and `:113`, `session-004.md:146`, `session-005.md:123` and `:124`. Still open, by design: `session-006.md:111` `[psl-1-6 → psl-4-2]` and `:116` `[psl-1-6 → psl-4-1]` (re-carries).
