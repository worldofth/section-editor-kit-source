decision: none
next_step: evaluator

# Generator Result: pds-5-2 (call 2, decision-resume pass)

This pass applied the maker's answer to Q1 (`handoffs/decision-1.md`: Option 2, a production-only `composer.json` generated at package time, with `section-editor-kit/sek-core` kept in `require`). P001 is now `packaging`, closed: on the final artifact Pass A, the view a wp.org reviewer gets, reports **0 items**. Every other row keeps its disposition from call 1. Nothing is escalated, so the orchestrator should dispatch the verification evaluator next.

## Acceptance Reasoning

### Pass type

**Decision-resume pass (rule 1).** The handoffs directory holds `evaluator-result-1.md` (assessment, `iterate`, no `## Routing` note), my `generator-result-1.md` (`decision: needed`, Q1), and `decision-1.md`, which is newer than both (12:19 against 11:51 and 12:08; `index.yaml` registers it last) and carries no `## Routing` note. The answer chooses work inside this task: the prompt names the packaging change as P001's remedy (Step 2, `missing_composer_json_file`) and lets the packaging scripts change "only after a human decision". It is not outside work like a WordPress re-bump, so I applied it.

### WordPress currency

Unchanged since call 1. Preflight `make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium` exit 0 (both HTTP 200). `build/pcp-report.json` `wordpress` on the final run: `pinned 7.1.2`, `latest_offer 7.1.3`, `latest_major_minor 7.1`, `readme_tested_up_to 7.1`, `latest_major_minor_newer_than_tested_up_to: false`. Same major.minor, so no `outdated_tested_upto_header` and no decision. The 7.1.3 patch against the 7.1.2 pin is information only.

### Sweep table (delta since call 1)

Only P001 changed. The full table, one row per P-ID, is `pcp-report.md` § 4.

| P-ID | Call 1 | Call 2 (final) | What changed | Evidence (frozen → final) |
|---|---|---|---|---|
| P001 | escalated | **packaging** (decided, `decision-1.md`) | `scripts/package-free.mjs`, `scripts/check-package.mjs`, `scripts/check-package.test.ts` (see "What was implemented") | A 1→0, A_repo 1→0, V 1→0, V_repo 1→0 |
| P002-P043 | accepted-warning | accepted-warning | none | item-for-item identical (P002 at `AdminPages.php:1108,1132` since P064) |
| P044-P062 | third-party | third-party | none | per-row counts identical, 490 total, not gated |
| P063 | third-party (absence) | third-party (absence) | none | final run: no File_Type_Check code in any pass |
| P064 | fixed | fixed | none this pass | `make test` still green (below) |
| P065 | observation | observation | none | no I18n item in any pass |

Final tally: packaging 1, accepted-warning 42, third-party 20, fixed 1, observation 1; annotated 0, escalated 0.

Diff of the final `build/pcp-report.json` against the frozen run (the assessment evaluator's `/tmp/tmp.pGB5FL1pyk/pcp-report-eval.json`), keyed on file, type, code and message, per pass: A, A_repo, V and V_repo each **remove exactly** `composer.json WARNING missing_composer_json_file` and **add nothing**. K and K_repo are unchanged. At line level the only other movement is P002 (1066,1090 → 1108,1132, from P064 in call 1). Shipping a `composer.json` did not change Pass V's prefix inference, because it is not a PHP file.

### Loop iterations (this call)

| Iteration | `npm run package:free` | `npm run check:package -- --allow-placeholder-urls` | `make plugin-check` |
|---|---|---|---|
| 3 (after the P001 packaging change) | 0 | 0 | 0 |
| 4 (determinism re-package, same source) | 0 | 0 | not re-run: same ZIP sha256, so `build/pcp-report.json` from iteration 3 describes the artifact in `build/` |
| Negative controls (not loop iterations): `node scripts/check-package.mjs <scratch copy of build/section-editor-kit> --allow-placeholder-urls` | n/a | (a) committed `FREE/composer.json` swapped in: exit 1, `FAIL source-parity` `composer.json: content differs from the production projection of the plugin composer.json (carries non-production keys: minimum-stability, prefer-stable, repositories, require-dev, autoload-dev, scripts)`; (b) `composer.json` removed: exit 1, `composer.json: missing from the artifact (package:free generates a production-only manifest; without it Plugin Check reports missing_composer_json_file)`. The scratch copy was deleted afterwards | n/a |

(Iterations 1 and 2 were call 1's, all exit 0.)

Final per-pass counts (iteration 3): **A 0 ERROR / 0 WARNING**; **A_repo 0 / 0**; V 477 / 82 (559); V_repo 477 / 82 (559); K 3 / 0; K_repo 3 / 0. Gate: `plugin_repo_errors` 0, `sek_core_plugin_repo_errors` 0, `sek_core_stub_plugin_repo_errors` 0, `third_party_vendor_items` 490 / 490, `result: pass`, `reasons: []`. Pass K's 3 ERRORs are the stub's own (`pass_k_ignored`); nothing under `src/`. Activation exit 0, all four log-line lists empty; 22 `SMOKE PASS` lines plus `SMOKE DONE smoke-complete`; teardown complete. Last line: `[plugin-check] exit=0 PASS: zero plugin_repo errors on the artifact, clean activation and smoke, teardown complete`.

Artifact: 411 files (410 plus `composer.json`), 474 ZIP entries, Version 1.2.0, ZIP sha256 `ae9b91ab0987474fe166fb21829f679f569778f0f91280dc93756ca9c277ef71`, identical across iterations 3 and 4. Report `generated_at` `2026-10-07T11:23:54+00:00`.

### BYPASSED hit list (iterations 3 and 4, verbatim from the check:package log)

```
BYPASSED placeholder-urls
  section-editor-kit.php:31: define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');
```

Every other rule PASS, including `source-parity` with the new composer.json check and `freshness`.

### Script gates, `make test` and `make check-pot`

- `npm run test -- --run scripts/check-package.test.ts`: exit 0, **126 passed**. Mutation check: with `scripts/check-package.mjs` reset to HEAD (scratch backup, then restored and `cmp`-verified), the same file gives exit 1 with **18 failures**. Nine are new cases that test the checker: the `no-dev-cruft` composer.json case and all 8 `generated root composer.json` cases. The other nine are pre-existing source-parity cases, whose fixture now carries the generated manifest that HEAD rejects as an extra file. The 4 `productionComposerJson` cases test the packager, so they pass either way.
- `npm run type-check`: exit 0. The first run failed (TS2352: TypeScript inferred `{}` as `productionComposerJson`'s return type from the `.mjs`); I added a JSDoc `@returns {Record<string, unknown>}` and a typed `out` local, and it then passed. This was an in-scope gate fix.
- `npm run lint`: exit 0.
- `make test`: exit 0. Free suite `Tests: 849, Assertions: 8242, Skipped: 1`; premium `OK (317 tests, 1659 assertions)`, the same as call 1. No PHP changed in this call.
- `make check-pot`: exit 0, both `.pot` files up to date. No string changed in this call.

## What was implemented

**P001, the packaging-contract change the maker chose (Option 2).**

`scripts/package-free.mjs`:
- `PRODUCTION_COMPOSER_KEYS` (`:242`): `name`, `description`, `type`, `license`, `require`, `autoload`, in that order.
- `productionComposerJson(source)` (`:252`): a pure projection onto those keys. It throws a `PackageFreeError` if `require` or `autoload` is missing, because a manifest without them would misdescribe the shipped `vendor/` and autoloader.
- `productionComposerJsonText(sourceText)` (`:272`): the exact shipped bytes (4-space JSON plus a trailing newline).
- `GENERATED_TOP_LEVEL = ['composer.json']` (`:234`).
- After `composer install` (`:762-763`), the staged lock is still deleted (it names container paths). The staged `composer.json`, which carries the container path repository, is now overwritten with the projection of the **committed** file instead of being deleted.
- `assertFinalTree()` exempts generated names from the strip-list leak check (`:666`). It requires `composer.json` and checks its bytes against the projection (`:683`).
- `STRIP_TOP_LEVEL` still lists `composer.json`, so the committed file is never copied. The header comment and the `STRIP_TOP_LEVEL` docblock describe the new contract.

`scripts/check-package.mjs`:
- `composer.json` is out of `ROOT_ONLY_CRUFT` (`:363`); `composer.lock` stays.
- `compareSource()` (`:698`) now projects `<pluginDir>/composer.json` with the packager's `productionComposerJsonText` (imported, so the two cannot disagree). It returns could-not-run if that file is missing or cannot be projected.
- It leaves the root `composer.json` out of the byte-equal tracked-file comparison, and a new `compareComposerManifest()` (`:658`) requires the file to exist as a regular file and be byte-equal to the projection. On a mismatch it names any non-production keys the file carries, or says it is not valid JSON.
- The header comment documents this.

`scripts/check-package.test.ts`:
- `composer.json` is out of the "fails on root cruft" table, and `composer.lock` stays in it.
- 13 new cases. One `no-dev-cruft` case: a generated root manifest is not cruft. Eight in source-parity's new `generated root composer.json` describe:
  - the generated manifest passes beside `vendor/autoload.php`;
  - a missing manifest fails, naming `missing_composer_json_file`;
  - the committed dev-shaped file fails, naming its non-production keys;
  - a manifest that also carries `repositories` fails, and so does one that carries `require-dev`;
  - a manifest with a dependency dropped fails;
  - a manifest that is not JSON fails, and so does a symlinked one;
  - a missing plugin `composer.json` gives could-not-run.
  
  Four in a `productionComposerJson` describe: key set and order; sek-core kept in `require` and the `SEK\` PSR-4 autoload; no monorepo, dev or path content in the text, and the output is deterministic; it throws on a missing `require` or `autoload`.
- The source-parity fixture now has a dev-shaped plugin `composer.json` (path repository, `require-dev`, `autoload-dev`, `scripts`, `minimum-stability`) and the generated manifest in the artifact.

The shipped file, verbatim from `build/section-editor-kit/composer.json` (also in `pcp-report.md` § 4):

```json
{
    "name": "section-editor-kit/section-editor-kit",
    "description": "A section-based content editor for WordPress",
    "type": "wordpress-plugin",
    "license": "GPL-2.0-or-later",
    "require": {
        "php": ">=8.2",
        "symfony/yaml": "^7.3",
        "section-editor-kit/sek-core": "*",
        "opis/json-schema": "^2.4"
    },
    "autoload": {
        "psr-4": {
            "SEK\\": "includes/"
        }
    }
}
```

**`pcp-report.md`.** § 3 (the frozen inventory) is unchanged: the section is byte-identical to call 1's, checked with `diff`. Updated sections:
- the opening paragraph;
- § 1 header facts (411 files, the new sha256, the scripts in Source, `generated_at`, and the hash history);
- § 2 (BYPASSED on every run);
- § 4: P001 → `packaging` with its evidence, the ID-set diff sentence, P063's evidence, the tally, and a new paragraph with the shipped manifest;
- § 5: counts table with the −1 WARNING deltas, determinism, and accounting 560 → 559;
- § 6: Pass A now reports nothing, and why call 1's A6 stripped-copy control still holds. Call 2 changed no PHP file, so every annotated line is byte-identical (`source-parity` passes);
- § 8: P001 resolved, not accepted, so it is not in the AC 6 reading; the vendor row's "default view" is now "no item";
- § 9: "Warnings resolved or justified" is now "Resolved or justified; AC 6 sign-off pending", and the readme and check:package rows are updated.

## Files changed

This call:
- `/data/projects/wp-component-editor/scripts/package-free.mjs`: the production `composer.json` projection and its exports; the generated manifest is written after the install; `assertFinalTree()` exemption and content check; comments.
- `/data/projects/wp-component-editor/scripts/check-package.mjs`: `composer.json` out of `ROOT_ONLY_CRUFT`; `GENERATED_COMPOSER_JSON`, `compareComposerManifest()`, and `compareSource()` projects and checks the manifest; comments.
- `/data/projects/wp-component-editor/scripts/check-package.test.ts`: the dev-shaped fixture, 13 new cases, and one removed table row.
- `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/pcp-report.md`: §§ 1, 2, 4, 5, 6, 8 and 9 and the opening paragraph updated; § 3 untouched.

Still in the working tree from call 1 (unchanged this call): `site/web/app/plugins/section-editor-kit/includes/AdminPages.php`, `includes/Strings.php`, `languages/section-editor-kit.pot`, `tests/AdminPagesTest.php`.

No new tracked file, so no `git add -N`. The shipped `composer.json` is generated, not tracked, and `source-parity` handles it explicitly. Not edited: `scripts/plugin-check.sh`, vendor code, `build/` (only regenerated by the packager), `pcp-baseline.md`, `spec.md`, the progress register, `handoffs/index.yaml`, and `.context/praxis/config/commands.json` (see Coordination notes). Nothing committed. Both dev stacks are up, as found.

## Deviations

None. The packaging-script change is the decided remedy (prompt Step 2, "`packaging` … Propose the exact change in your `## For the human` block", then Boundaries, "Packaging scripts change only after a human decision"; `decision-1.md` records it). It follows the Option 2 change proposed in call 1, with three refinements inside it:
- the checker compares bytes rather than a deep-equal. This is stricter, and it also pins key order and determinism;
- the packager's `assertFinalTree()` checks the bytes too;
- the projection throws when `require` or `autoload` is missing.

In-scope fix: the JSDoc return-type annotation that `npm run type-check` required (above).

## Coordination notes

**Stale harness note, for the documentation step.** `.context/praxis/config/commands.json` → `notes.plugin-check` (line 143) still says: "Expect the WARNING missing_composer_json_file in Pass A (package:free deletes composer.json)." That is no longer true. This task's boundaries do not let me edit that file. Proposed replacement: "Pass A is expected to report no items: package:free ships a generated production-only composer.json (pds-5-2, decision-1), so missing_composer_json_file no longer fires." The commands.json package-free/check-package notes, if any, should say that `check:package`'s `source-parity` now also checks the generated root `composer.json`.

pds-3-1 (`package:free`) and pds-3-2 (`check:package`) are completed tasks. Their deliverables changed here under a recorded maker decision, so a reviewer of those contracts should read `decision-1.md`.

## AVL evidence

Unchanged from call 1, except that A6's Validation Method now cites the final run. Proposed row text for `spec.md`'s Assumption Validation Log; the documentation step applies it only after a verification `pass`.

- **A6** (PCP REST/nonce + interpolated-table-name warnings are resolvable via justified `phpcs:ignore`):
  - Current Status: `Confirmed`
  - Validated When: `Phase 5 (pds-5-2), 2026-10-07, on the packaged artifact`
  - Validation Method: `make plugin-check` on `build/section-editor-kit` (Plugin Check 2.1.0, WordPress 7.1.2, production, WP_DEBUG off). On the final artifact (ZIP sha256 `ae9b91ab…ef71`), Pass A reports no item at all, so none falls on any of the 58 annotated lines. A control run on a scratch copy of the call-1 artifact, with the 58 annotation comments removed and line numbers kept, reports for each annotation an item of exactly each named sniff on the governed line (82 items: 18 ERROR, 64 WARNING) and nothing elsewhere. The annotated PHP is byte-identical between the two artifacts. Evidence: `pcp-report.md` § 6.
  - Outcome: `Line-scoped phpcs:ignore annotations are honoured on the distributed artifact, including on ERROR-type findings (OutputNotEscaped 14, ExceptionNotEscaped 2, rename_rename 1, NonEnqueuedScript 1). The REST/nonce part of the assumption is proven by annotation: 15 NonceVerification ignores (14 Recommended, 1 Missing) are honoured. The interpolated-table-name part was superseded in pds-1-4 (D2): the {$table} findings were fixed in code with the %i identifier placeholder, so no table-name annotation exists and none was needed; the 10 remaining DirectDatabaseQuery ignores on the plugin-owned clipboard table are honoured.`
- **A7** (Un-minified source-in-plugin satisfies guideline #4 with no external repo required):
  - Current Status: `Confirmed (code-side); closed-with-deferral (human review → Phase 6)`
  - Validated When: `Phase 5 (pds-5-2), 2026-10-07 (code-side); the wp.org human review dimension is closed-with-deferral to pds-6-3`
  - Validation Method: `Shipped artifact inspection: vite.config.ts:83 minify: false; dist/assets/main-DkLBzE7M.js 728,993 bytes / 20,525 lines (35.5 chars per line), readable identifiers; the 31 of 558 named functions with 1-2 character names are third-party code shipped pre-minified by its publishers (sonner, cmdk) or genuine names (is, cn); every other chunk averages 25-57 chars per line; check:package no-source-maps passes.` (dist/ is unchanged by this call: `freshness` passes against the same build.)
  - Outcome: `The artifact ships human-readable, un-minified JavaScript, so guideline #4 is met on the code side with no external source repository. Whether the wp.org reviewer accepts it is the human-review dimension, routed to pds-6-3 by COORDINATION-NOTE [pds-5-2 → pds-6-3]; not overclaimed here.`
- **A5** (Marketing + docs sites are live before submission, so `SEK_DOCS_BASE_URL` resolves):
  - Current Status: `Pending (deferred to pds-6-1: the domains are not bought, D1)`
  - Validated When: `Phase 6 (pds-6-1), blocked until the docs and marketing domains are bought and live`
  - Validation Method: `Pre-submission checklist (pcp-report.md § 9)`
  - Outcome: `Not validated in Phase 5. pds-5-2 confirmed the artifact's only placeholder URL is SEK_DOCS_BASE_URL (section-editor-kit.php:31, the single BYPASSED placeholder-urls hit); the Plugin URI and readme links move with the same swap. pds-6-1 owns it.`

## Coordination-note evidence

Existing notes addressed to pds-5-2 (latest copies in `progress/session-029.md`). Each can be closed on this evidence once the verification evaluator passes:

- `[pds-4-review → pds-5-2]` WordPress currency: **close.** Latest offer 7.1.3, `Tested up to: 7.1`, same major.minor (`build/pcp-report.json` `wordpress`, `latest_major_minor_newer_than_tested_up_to: false`). `pcp-report.md` § 9 repeats the check before upload.
- `[pds-3-review → pds-5-2]` BYPASSED hit list: **close.** Exactly `section-editor-kit.php:31` on all four pds-5-2 runs (verbatim above).
- `[pds-3-1 → pds-5-2]` vendor file types: **close.** P063: no File_Type_Check code fires on the shipped vendor markdown, LICENSE, NOTICE, `.editorconfig` or `yaml-lint` files. With P001 resolved, the final run has no File_Type_Check item of any kind.
- `[pds-1-4 → pds-5-2 / A6]` annotations honoured on the artifact: **close.** 58 of 58 are honoured (`pcp-report.md` § 6).

New notes proposed (unchanged from call 1):

- `COORDINATION-NOTE (open): [pds-5-2 → pds-6-3] A7 human-review dimension — the artifact ships un-minified dist/ JavaScript (main bundle 20,525 lines, 35.5 chars per line, minify: false) and no source maps; whether the wp.org reviewer accepts that as guideline #4's human-readable code is confirmed only at the human review (deferred: the review happens at submission, pds-6-3).`
- `COORDINATION-NOTE (open): [pds-5-2 → pds-review-full] hard-coded English labels — the config editor's field labels and descriptions in includes/AdminPages.php:474-542 (renderEditorPage(), post-type and section editor configs) are bare literals, not __()/Strings; Plugin Check does not flag them and wp.org does not require it (deferred: an i18n completeness decision, not a submission blocker).`
- `COORDINATION-NOTE (open): [pds-5-2 → pds-review-full] file-mod permission is inconsistent across theme writes — the starter install (StarterInstaller::blockers(), context sek_starter_install) and, since pds-5-2, the manual setup form (AdminPages, context sek_create_config) refuse when wp_is_file_mod_allowed() is false, but ConfigFileManager's writeFile/deleteFile/duplicateFile/renameFile (the config editor) and StarterInstaller::uninstall() still write or delete theme files (deferred: outside pds-5-2's decided scope; a product decision whether DISALLOW_FILE_MODS should also lock the config editor and the removal).`

## Resume Instructions

- **Next step:** verification evaluator (`next_step: evaluator`). It should re-run the loop and gates:
  - `npm run package:free`, `npm run check:package -- --allow-placeholder-urls`, `make plugin-check`;
  - `make test`, `make check-pot`;
  - `npm run type-check`, `npm run lint`, `npm run test -- --run scripts/check-package.test.ts` (the packaging scripts changed);
  - the § 7 sweep command, and the § 3 diff against `evaluator-result-1.md`.
- **State:** all source changes are in the working tree, uncommitted. `build/` holds the final artifact (sha256 `ae9b91ab…ef71`) and its `pcp-report.json`. Both dev stacks are up.
- **Open decisions:** none.

## Lessons applied

- `out-of-scope-validation` (prescribed): P001 was not passed with a caveat. It stayed `escalated` until the maker decided, and it is now closed by the decided fix, with the WARNING's absence proven by a re-run. The stale `commands.json` sentence sits outside this task's edit boundary, so it is routed to the documentation step rather than edited or ignored.
- `flip-avl-row-at-validating-phase-not-closure` (prescribed): A6 and A7 propose terminal states now, in this validating phase. A6 is `Confirmed` with its scope split. A7 uses the split-evidence form, with the deferred dimension routed to `[pds-5-2 → pds-6-3]`. A5 stays non-terminal with an explicit deferral to pds-6-1.
- `test-failures-never-out-of-scope`: the TS2352 type-check failure that my change introduced was fixed in the same pass. `make test` and `make check-pot` were re-run although no PHP or string changed.
- `sweep-table-in-handoff`: the delta table above, and `pcp-report.md` § 4 keeps exactly one row per P-ID.
- `schema-generation-invariant`: the shipped `composer.json` is generated output. Only the packager writes it, from the committed source, and the checker verifies it against the same projection function. It is never hand-written.
- `prefer-escaping-fix-over-annotation` (by analogy): the WARNING was removed at its cause (the missing file), not accepted with a reason.
