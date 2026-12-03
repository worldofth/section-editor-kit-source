## Session 7 - 2026-11-24T20:13:02Z REVIEW-FIX SESSION

### Task: psl-1-review - Phase 1 review — Source split (reality-tests A1)
**Status**: passed
**Complexity**: 1hr -> actual: one review, one human decision, one inline review-fix pass, plus the orchestrator's main-thread Mermaid renders

Format followed: `documentation/review.md` (review type `phase-review`, phase 1). Prior handoffs read: `review-result-1.md`, `human-decision-result-1.md` and `review-fix-result-1.md` (with its orchestrator addendum). Report: `.context/praxis/specs/public-source-launch/reviews/phase-1-review.md`.

### Summary

The Phase 1 review returned REQUEST_CHANGES with no Critical or High findings (three Medium, M1 to M3, and four Low, L1 to L4). The maker answered "code fix all / lessons and templates approve", and the review-fix step fixed every finding inline: no tasks, no sub-phase, no Phase 1.5. Every gate was re-run green afterwards, and the orchestrator ran the four Mermaid renders on the main thread (all exit 0 after a one-token fix of a pre-existing parse error). Phase 1 is clean, A1 is `Refined`, and `psl-2-1` is next.

### Review findings

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| M1 | Medium | psl-1-5 D1's schema consequence was undecided, and the docs-site schema copy broke its "byte-identical" contract | Fixed: free-schema loss accepted (no Pro-side schema extension); psl-5-1 bullet added to `project-plan.md`; `session-006:114` and `session-005:126` flipped to closed; the psl-5-1 note is emitted below |
| M2 | Medium | P3 incomplete: the Pro npm scripts failed with raw errors in a free-only checkout | Fixed: `scripts/if-pro.mjs` guard, `scripts/if-pro.test.ts` (19 tests), six `package.json` scripts wired through it, `notes.free-only-checkout` corrected |
| M3 | Medium | A1's Outcome overstated its evidence (psl-1-5 D1 was caught by free's freshness test, not a Pro suite) | Fixed: A1 row now `Refined`, Outcome names D1 |
| L1 | Low | Mermaid renders for the four edited diagrams never run | Fixed by the main thread: four renders, then five notes flipped |
| L2 | Low | `overall-architecture.md` still drew the ComponentCard Usage button gated on `isPremiumActive` and kept a FeatureFlagsProvider TODO; `field-type-addition-surface.md` still named the `vite.config.ts` define block | Fixed (a third stale mention of the define block in the lesson cross-reference was found and fixed too) |
| L3 | Low | Stale "premium" wording in free comments (`AdminPages.php`, `Strings.php`, `useRegisteredShortcodes.ts`, `src/main.tsx`) | Fixed; the `.pot` was regenerated because `make check-pot` is a byte diff |
| L4 | Low | `session-003.md` said `_sekeditor_data` (key is `_sek_data`) and overclaimed A1 | Fixed |

Nothing was deferred or skipped. The review's AC verdicts stand: AC 1 MET (scratch proof 8/8, 99-token sweep 0 hits, positive control 10 Pro dist files) and AC 2 MET (browser round trips on premium and free).

### Human decisions

The maker's reply, verbatim: "code fix all / lessons and templates approve".

**Decision 1 (code): REQUEST_CHANGES, fix all, no opt-outs.** M1 to M3 and L1 to L4 were all routed to review-fix, with M1 taking the reviewer's recommended default.

**Phase 1 sign-off points.** The maker gave no separate sign-off answers; the orchestrator recorded the reviewer's recommended answers, which the maker accepted in the same reply. Recorded verbatim from `human-decision-result-1.md`:

- A1 status: "**A1 status: Refined** (review-fix item, the `spec.md` A1 row only, done with M3). Wording: "Refined: Option A keeps one React/context/sonner instance (confirmed); Pro's suites catch editor and runtime split regressions but not Pro's schema surface, which only free's schema-freshness gate covers."" Follow-up created: none beyond the M3 edit itself.
- Free-only-stack e2e run: "**Free-only-stack e2e run: psl-4-2 confirmed as owner** (record-only). The note `[psl-1-6 → psl-4-2]` at `session-006.md:111` stays as emitted. psl-4-2's task creation must add the run (`SITE=free`, `--project=spot-check-free`, premium stack absent)." Follow-up created: the re-carried note to psl-4-2 below.
- Phase 2 readiness: "**Phase 2 readiness: confirmed** (no Phase 1.5). psl-2-1 may start once this review-fix lands." Follow-up created: the psl-2-1 hand-off below (Appendix B list and the `scripts/if-pro.mjs` inventory note).

**Decision 2 (lessons): approve all.** Six items: the `wp-cross-plugin-hook-contract` amendment, the behaviour-premise sub-pattern in `spec-assumption-verification`, the token-list-reuse facet in `detector-must-not-contain-its-own-token`, the type-move facet in `schema-generation-invariant`, `one-mutant-per-asserted-attribute` 4 to 5, and no new module-load-registration lesson.

**Decision 3 (templates): approve all** eight recommendations (Rec 1 to Rec 8).

### Remediation applied

Applied by review-fix inline (`review-fix-result-1.md`), grouped by area.

**Code and tooling.** New `scripts/if-pro.mjs` (Pro counts as present when both `pro/vite.config.ts` and the Pro plugin main file exist; absent means one `[<script>] Pro not present …: skipping` line, exit 0 for `test:pro` and `type-check:pro`, exit 2 for `build:premium`, `package:pro`, `check:package-pro` and `release:pro`) and `scripts/if-pro.test.ts` (19 tests; five mutants each failed the suite). `package.json` carries the six rewired scripts. Comment-only edits: `src/main.tsx`, `src/hooks/useRegisteredShortcodes.ts`, `site/web/app/plugins/section-editor-kit/includes/AdminPages.php`, `includes/Strings.php`; the free `section-editor-kit.pot` was regenerated (one `#. translators:` line).

**Records.** `.context/praxis/config/commands.json` (`notes.free-only-checkout`, `notes.build-profiles`, `browser-testing.click-hang`, `classic-theme-testing.global-section-seed`); `spec.md` (A1 row only); `project-plan.md` (psl-5-1 bullet); `progress/session-003.md` (L4), `session-005.md`, `session-006.md` (note flips).

**Diagrams.** `overall-architecture.md` (CC_USAGE_BTN node, edge and class entry removed; key point reworded; TODO deleted; the orchestrator's `#quot;module#quot;` render fix) and `field-type-addition-surface.md` (three wording sites). See Diagrams below.

**Lessons (Decision 2), all in `.context/praxis/lessons/`.** `total_lessons` stays 110, no new lesson.

| Lesson | Change | Files |
|---|---|---|
| `wp-cross-plugin-hook-contract` | 4/5/10/20 hierarchy, production-order test, hand-fired-action facet, editor-data filter facet; weight stays 3 | `index.yaml`, `wp-cross-plugin-hook-contract.md` |
| `spec-assumption-verification` | behaviour-premise sub-pattern; weight stays 4 | `index.yaml`, `spec-assumption-verification.md` |
| `detector-must-not-contain-its-own-token` | token-list-reuse facet; weight stays 3 | `index.yaml`, `detector-must-not-contain-its-own-token.md` |
| `schema-generation-invariant` | type-move facet; weight stays 4 | `index.yaml`, `schema-generation-invariant.md` |
| `one-mutant-per-asserted-attribute` | weight 4 to 5; summary and Validation record psl-1-2, psl-1-4, psl-1-6 | `index.yaml`, `one-mutant-per-asserted-attribute.md` |

**Templates (Decision 3).**

| Rec | File | Change |
|---|---|---|
| 1 | `.context/praxis/templates/evaluator/prompt.md` | Bundle Freshness note replaced; Build Invariants and Deletion-Completeness use `rg -uu`; Pro-export leak line; section map refreshed |
| 2 | `.frameworks/praxis/routes/create-next-tasks/SKILL.md` | Step R1 item 7 gains behaviour premises as a fact class |
| 3 | `.context/praxis/templates/documentation/standard.md` | ranged-read hint for `deviation.md` (offset 1 limit 386, then offset 387) |
| 4 | `.context/praxis/templates/generator/refactor.md` | generated-artefact consumers of a moved type |
| 5 | `documentation/standard.md` Step 4 (mirrored into `documentation/deviation.md` Step 5) | diagram sweep for deleted or renamed identifiers |
| 6 | `commands.json` | `browser-testing.click-hang` (wording hedged: the native-confirm observation is "source not traced") |
| 7 | `commands.json` | `classic-theme-testing.global-section-seed` |
| 8 | `.context/praxis/templates/composition-diagram.md` | psl-1-1 three-outcome example on a `react-component` backbone |

The review-fix step also noted that the composition diagram needs no structural sync (no template created, renamed or removed).

### Phase-1 identifiers for psl-2-1's mapping

Copied from the review's Appendix B (`reviews/phase-1-review.md:447-470`). It is a hand-off list for psl-2-1's task creation, enumerated with `git diff 9153999b..HEAD -- site/web/app/plugins packages` (added lines, `sek`-family tokens) plus the new-file list. `FREE` is `site/web/app/plugins/section-editor-kit`, `PRO` is `site/web/app/plugins/section-editor-kit-pro`.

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

Added by review-fix (not in the review's Appendix B): `scripts/if-pro.mjs` names the Pro plugin path `site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php` (a file and directory name, allowlisted under D5) and no other `sek` identifier. The Pro scripts named in `package.json` (`test:pro`, `type-check:pro`, `build:premium`, `package:pro`, `check:package-pro`, `release:pro`) are now wrapped by it. Phase 2 should also watch three things (from the review's A1 sign-off): every rename slice runs `npm run check:schema` and `lint:config` (and docs-site's schema copy, M1) beside both suites; the version-guard predicate has three copies to move together; and `check:free-source` inherits any Tier A rename.

### Assumption Validation Log

The spec under audit is `public-source-launch` (`.context/praxis/specs/public-source-launch/spec.md`, A1 to A8). Per-row disposition:

| Row | Disposition |
|---|---|
| A1 | Terminal, reworded by review-fix: `Confirmed` became `Refined` (M3 and the sign-off). The Validation Method citations were re-read by the review and exist (single `vendor-react` chunk, the `a1-0{1..4}` and `eval-0{1..4}` screenshots, the suite counts re-run equal at Pro Vitest 163, Pro PHPUnit 342, premium Playwright 33, psl-1-1's before-state, psl-1-5's browser results). The review-fix hunk is quoted below. |
| A2 | `Pending`, untouched; validated in a later phase |
| A3 | `Pending`, untouched |
| A4 | `Pending`, untouched |
| A5 | `Pending`, untouched |
| A6 | `Pending`, untouched |
| A7 | `Pending`, untouched |
| A8 | `Pending`, untouched |

The `git diff -- .context/praxis/specs/public-source-launch/spec.md` hunk (the only change to the file; long Validation Method text unchanged and elided here as `…`):

```
-| A1 | Option A keeps one React/context instance; Pro's suites catch split regressions | Assumed (medium confidence) | Confirmed | Phase 1 (psl-1-5, psl-1-6) | … | Pro and free share one React and sonner instance after the split and no check found a regression the Pro suites missed; limits: no Pro-registered effect raises a toast today (…), and the free-only-stack Playwright run is unproven in Phase 1. |
+| A1 | Option A keeps one React/context instance; Pro's suites catch split regressions | Assumed (medium confidence) | Refined | Phase 1 (psl-1-5, psl-1-6; refined at psl-1-review) | … | Refined: Option A keeps one React/context/sonner instance (confirmed); Pro's suites catch editor and runtime split regressions but not Pro's schema surface, which only free's schema-freshness gate covers. Counterexample: psl-1-5 D1 (the `global-section` schema variant leaving free's generated schemas when the type left free's `FieldType` union) was caught by free's schema-freshness test (`scripts/lint-config.test.ts`), not by a Pro suite. Limits: no Pro-registered effect raises a toast today (…), and the free-only-stack Playwright run is unproven in Phase 1. |
```

### Coordination notes

Sweep: `rg -n 'COORDINATION-NOTE' progress/ spec.md` before this session found 18 lines (15 notes, plus three prose disposition lines in session-005 and session-006). Disposition as found:

| Source line | State as found | Disposition |
|---|---|---|
| `session-001:95`, `session-002:64`, `session-004:142` | closed (psl-1-4, psl-1-3, psl-1-4) | left untouched |
| `session-004:146`, `session-005:123`, `session-006:112` (psl-1-4 diagrams, to psl-1-review) | closed by the orchestrator after the renders | closed: psl-1-review, from psl-1-4 |
| `session-005:124`, `session-006:113` (psl-1-5 diagrams, to psl-1-review) | closed by the orchestrator after the renders | closed: psl-1-review, from psl-1-5 |
| `session-005:126`, `session-006:114` (D1 schema, to psl-1-review) | closed by review-fix (M1) | closed: psl-1-review; the follow-up is the new psl-5-1 note below |
| `session-005:127`, `session-006:115` (evaluator template, to psl-1-review) | closed by review-fix (Rec 1) | closed: psl-1-review |
| `session-005:125` | closed by psl-1-6 | left untouched |
| `session-006:111` (to psl-4-2) | open | re-carried below, source left as found |
| `session-006:116` (to psl-4-1) | open | re-carried below, source left as found |

No note addressed to a `psl-final` task exists, so there is no register gap to flag. Re-carried and new notes (three tokens, each at line start):

COORDINATION-NOTE (closed: psl-4-2; re-addressed to psl-4-3): [psl-1-6 → psl-4-2] playwright.config.ts, tests/e2e/shared/global-setup.ts — the free-only-stack Playwright run is unproven: with Pro present, `--project=spot-check-free` still fails in `globalSetup` (`Premium Docker site is not accessible ... HTTP 404`) once the premium stack is down, because the setup keys on Pro's presence and cannot see the project selection (Playwright 1.59.1); only `playwright test --list --project=spot-check-free` was proven in a Pro-absent scratch copy (27 tests, no premium project). Task creation for psl-4-2 should add a `spot-check-free` Playwright run on a free-only stack (a clone with no Pro plugin and no `docker/premium-site/`, run with `SITE=free`, since the Makefile default is `SITE ?= premium`), a scope its plan does not carry today; psl-1-review confirmed psl-4-2 as owner (the maker accepted it in `human-decision-result-1.md`), so the run is required there (deferred: psl-4-2's gate is a clone, `npm ci`, the free build and a `dist/` byte-compare with no Playwright run, and psl-1-6 cannot prove a stack the export has not produced); original token at session-006.md:111 — re-addressed to psl-4-3 at session-030 by the maker task-creation decision (2026-11-27); see the open token [psl-1-6, re-addressed → psl-4-3] in session-030.md.

COORDINATION-NOTE (open): [psl-1-6 → psl-4-1] Makefile, docker/premium-site/ — the export must not carry `docker/premium-site/` (D12), and the Makefile default `SITE ?= premium` means every target (`make up`, `make check-pot`, `npm run check:pot`) then needs `SITE=free` or fails loudly in a free-only checkout; `docs-site/` is required by `check:docs-links` (exit 2 without it) and its two Vitest cases skip with a logged reason (deferred: the export manifest and the Makefile default belong to the Phase 4 export, outside this toolchain task); original token at session-006.md:116

COORDINATION-NOTE (closed: psl-5-1): [psl-1-review → psl-5-1] docs-site/src/lib/field-reference/section.schema.json — psl-1-5 D1 removed `type: global-section` from free's committed schema (the free-schema loss is accepted, with no Pro-side schema extension, per M1 and the maker's decision), but the docs-site copy still lists it, which breaks the copy's byte-identical contract with free's schema; psl-5-1 refreshes it per the bullet added to `project-plan.md` (refresh the copy from free's committed schema, then `npm run generate:field-reference`; `global-sections-authoring.mdx` keeps documenting the type in prose) (deferred: docs-site is a nested repo this review's fixes did not touch, and the refresh belongs to the Phase 5 docs work; closes when psl-5-1's trace shows the docs-site copy equals free's schema)

Self-grep `rg -n '^COORDINATION-NOTE \(open\)' progress/session-007.md` returned 3 lines, equal to the three notes carried. The notes inside prose above are not line-start tokens, so the count stays exact.

### Diagrams

The review-fix step edited two diagrams and touched code that a Phase 1 diagram depicts, so Step 5 ran (R4-L3). The `/mermaid-diagram` command is not among the skills available to this step, so the changelog entries and `updated` dates were written directly in the same format; the renders were not run here (the orchestrator ran them on the main thread, per the task notes).

| Diagram | Impact | Action |
|---|---|---|
| `overall-architecture.md` | minor (a stale node and edge removed, key point reworded, plus the render-fix label token) | Changelog entry appended; `updated` stays 2026-11-24; status stays `implemented` |
| `field-type-addition-surface.md` | minor (three wording sites) | Changelog entry appended; `updated` stays 2026-11-24; status stays `implemented` |
| `reconciliation-flow.md` | no content change; render only | No action; the orchestrator's render exited 0 (4 charts) |
| `release-pipeline.md` | no content change; render only | No action; render exit 0 |

Review-fix's identifier sweep of the four fenced diagrams for Phase-1-deleted identifiers (`isPremiumActive`, `FeatureFlagsProvider`, `GreyedOutTab`, `featureFlagsUrl`, `isPremiumPluginActive`, `getPremiumFieldTypesDirectory`, `getGlobalContentTypeConfig`, `premium.yaml`, `CC_USAGE_BTN`) found only changelog `reason:` lines and one historical "premium.yaml was deleted in psl-1-5" sentence. No diagram was set to `outdated`: both edits were minor and the renders passed.

Orchestrator renders (`npx --yes @mermaid-js/mermaid-cli`): `overall-architecture.md` exit 1 on the first run (`Parse error on line 22 … got 'STR'` at `ESM_FILTER`, `injects type=\"module\"`; the failure predates Phase 1, dating from pa-9/pa-9.5 `8680480b` and `772a4843`), then exit 0 after replacing `\"module\"` with `#quot;module#quot;` on line 82; `reconciliation-flow.md` 0 (4 charts); `field-type-addition-surface.md` 0; `release-pipeline.md` 0. The earlier diagram changelog entries that say "render not run" (psl-1-4, psl-1-5) remain true as historical records; the new entries state that the render has since passed.

### Deferrals

None from the review. Deferred notes are the three re-carried above: psl-4-2 (free-only-stack Playwright run), psl-4-1 (export manifest and Makefile default), and psl-5-1 (docs-site schema copy). The psl-5-1 bullet is recorded in `project-plan.md`. Each is addressed to a not-yet-run phase (route (c)); none is post-spec.

### Follow-on tasks suggested

None new. Existing tasks carry the work: `psl-2-1` (hand-off list above), `psl-4-1`, `psl-4-2` (must add the `SITE=free` `spot-check-free` run to its task creation) and `psl-5-1` (docs-site schema refresh). Re-review is not recommended: every review-fix item is records, a small guard with its own tests, comments and diagrams, and the full gate set is green.

### Lessons Applied

`wp-cross-plugin-hook-contract`, `spec-assumption-verification`, `detector-must-not-contain-its-own-token`, `schema-generation-invariant` and `one-mutant-per-asserted-attribute` were all amended or reinforced by review-fix (see Remediation applied). `schema-generation-invariant` also drove the `.pot` regeneration instead of passing a stale `check-pot` through, and `test-failures-never-out-of-scope` governed the same decision. Neither the review-fix handoff nor this session cites any other lesson as shaping its approach.

### Validation

From `review-fix-result-1.md`, all exit 0 and run sequentially: `make up`/`isAccessible` free and premium (HTTP 200); `make test` free 872 tests, 8280 assertions, 1 skipped and Pro 342 tests, 1736 assertions; `make check-pot` first run exit 2 (stale free `.pot` after L3's translators-comment edit), then 0 after `make make-pot`; `npm run type-check`, `lint`; `npm run test -- --run` 134 files, 2415 tests (the review's 2396 plus `if-pro.test.ts`'s 19); `type-check:pro` and `test:pro -- --run` 17 files, 163 tests, both through the guard; `check:free-source` 277 files, 0 hits; `lint:config:field-types`; `check:docs-links`; `build:free` `main-DlaXrt3o.js` and `build:premium` `main-8zTo6zdq.js` (one `vendor-react` chunk), both identical to the review; `release:free` OK, no BYPASSED, sha256 moved to `80c03665…` (expected, shipped free PHP and `.pot` changed); `release:pro` OK, sha256 `f118f6a3…` unchanged; Playwright premium 33 passed and free 25 passed with 2 designed skips; the free-only scratch proof re-run (every free command 0; the M2 probes gave `test:pro` 0, `type-check:pro` 0, `build:premium`, `package:pro`, `check:package-pro`, `release:pro` each 2, one skip line each; dist sweep 97 tokens, 0 hits, positive control 10 Pro dist files). The agent-browser flows were not re-run, because both bundles kept their content-hashed names and the PHP edits are comment-only (closure-gate option (a)). Mermaid renders: all four exit 0 (orchestrator addendum).

### Next action

- `psl-2-1` (the rename mapping, allowlist and reconciliation, plus the `check:prefix` sweep gate) is next. Its task creation reads the Appendix B list above and the `scripts/if-pro.mjs` note.
- psl-4-2's task creation adds the free-only-stack Playwright run; psl-4-1 and psl-5-1 pick up their notes.

---
