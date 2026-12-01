# Session 004: pds-1-4 (iteration 1) — PHP compliance sweep for free plugin PHP

**Task:** pds-1-4 — PHP compliance sweep driven by the Plugin Check baseline  
**Status:** passed  
**Type:** deviation  
**Completed:** 2026-10-02  

## Overview

The generator completed the entire Plugin Check compliance sweep against the pds-1-1 baseline (30 `fix` rows, 18 `annotate` rows, 263 findings). All 48 pds-1-4 baseline rows are resolved. The after-run of the exact `pcp-baseline.md` command lines reports **3 `plugin_repo` ERRORs (was 188) and 1 WARNING (was 78)**. All four remaining findings are owned by later tasks (B004, B005, B044: `strip:pds-3-1`; B043: `readme:pds-4-2`). Pass C (sek-core `src/`) went from 2 findings to 0.

The evaluator validated all mechanical checks (php-test, check-pot) and re-ran Plugin Check against the dev tree, confirming the generator's claimed 3 ERROR / 1 WARNING (all four owned by downstream tasks, none attributable to pds-1-4).

## Changes Summary

| File | Changes | Count |
|---|---|---|
| ABSPATH guards | Added to 29 files (24 includes, 5 sek-core src) | 29 files |
| Strings.php | Literal text domain ×108; constant removed; 15 translators comments; 8 numbered-placeholder msgids | 1 file |
| AdminPages.php | wp_trigger_error, sanitisation, wp_json_encode, wp_kses_post, escaping, wp_mkdir_p, mkdir/chmod, 7 phpcs:ignore | 1 file |
| AssetLoader.php | 2 MissingVersion annotations; stale comment ref fixed | 1 file |
| ClipboardRepository.php | %i identifier placeholder ×5; esc_html exceptions ×3; 10 DirectQuery/NoCaching annotations | 1 file |
| ConfigFileManager.php | Escaped exception parts ×12; 2 chained-$e annotations; wp_mkdir_p ×3; wp_delete_file; rename annotation | 1 file |
| ConfigFormHandler.php | Message sanitisation; sek_config_data InputNotSanitized annotation; 4 NonceVerification annotations | 1 file |
| ConfigLoader.php | Escaped exception parts; migration-conflict message escaped | 1 file |
| DemoContentHandler.php | Link markup moved to escaped echoes; 2 NonceVerification annotations | 1 file |
| DemoImporter.php | 3 escaped exceptions; wp_delete_file; 6 SlowDBQuery annotations | 1 file |
| MetaBox.php | esc_html empty state; esc_attr moved; inline wp_json_encode islands | 1 file |
| Migrations/Path.php | Escaped exception part | 1 file |
| PostMeta.php | sek_data InputNotSanitized annotation and explanatory comment | 1 file |
| PreviewController.php | wp_parse_url; nonce header sanitised; 2 echo $html annotations; 1 NonEnqueuedScript annotation; json_encode → wp_json_encode ×10 | 1 file |
| SectionRenderService.php | Escaped exception part | 1 file |
| Remaining includes | Guard added; no other changes | 11 files |
| section-editor-kit.pot | 15 `#. translators:` lines; 8 `msgid` pairs from B003 | 1 file |
| Tests | ArrayRegistryTest log assertion removed, renamed, new escape test added; ConfigLoaderTest expectations updated to &quot; | 2 files |

## Sweep Table

The baseline rows are dispositioned in the generator's sweep table (48 pds-1-4 rows + 1 B051 pds-1-3 row + explicit zero-count rows for pds-1-2 and escalate:human, plus 29 guard rows). Every row names the source of truth checked before deciding.

**Baseline disposition counts:**
- 30 `fix:pds-1-4` rows: all resolved in code
- 18 `annotate:pds-1-4` rows: all annotated with justified `phpcs:ignore`
- 1 `fix:pds-1-3` row (B051): resolved by pds-1-3
- 1 `readme:pds-4-2` row (B043): owned by pds-4-2
- 3 `strip:pds-3-1` rows (B004, B005, B044): owned by pds-3-1
- 0 `fix:pds-1-2` rows
- 0 `escalate:human` rows

**Plugin Check before / after:**

| Pass | Before ERROR / WARNING / total | After ERROR / WARNING / total | After `plugin_repo` ERRORs |
|---|---|---|---|
| S (static) | 188 / 78 / 266 | 3 / 1 / 4 | 3 |
| R (static + runtime) | 188 / 78 / 266 | 3 / 1 / 4 | 3 (`--categories=plugin_repo`: 3 ERROR, 1 WARNING) |
| C (sek-core `src/` only) | 1 / 1 / 2 | 0 / 0 / 0 | n/a (only the 3 known stub-induced items, all outside `src/`) |

## Deviations from Plan

Three deviations were reported and pre-approved by the baseline.

### D1: B003 changes 8 msgids to numbered placeholders

The 8 strings in `Strings.php` (`fieldTypeLoadErrorMessages()` and `errorPrefixMessages()` closures) now use numbered placeholders (`%s` → `%1$s`/`%2$s`/`%3$s`) to resolve `UnorderedPlaceholdersText`. The baseline row B003 explicitly carves out "exactly these 8 msgid edits" and is the only fix for this `plugin_repo` ERROR. No other fix exists for this sniff; suppressing it would not be "genuinely safe". The composed English output of every `sprintf` is unchanged, and no PHPUnit or e2e assertion moved.

This conflicts with the stated Boundaries line "No translatable string literal should change". The generator documented a revert path: restore the 8 literals in `Strings.php` and run `make make-pot`, leaving 8 `plugin_repo` ERRORs that would then need a different disposition.

- **Classified as:** pre_approved (baseline B003 carve-out; prompt Step 3 confirms deviations are discoverable at runtime and per-row Decisions are possible)
- **Budget counted:** no (pre_approved: true always implies budget_counted: false)

### D2: Four baseline `annotate` rows were fixed in code instead

B018/B030 (data islands): `wp_json_encode` inline at the echo is a WPCS escaping function per `EscapingFunctionsTrait`, so no suppression is needed. B039/B040 (table-name interpolation): replaced with the `%i` identifier placeholder (WP 6.2+), which resolves both findings without a suppression. The output and SQL semantics are unchanged in both cases.

- **Classified as:** pre_approved (prompt Step 3: "Do not 'fix' a row by suppressing it unless it is genuinely safe"; Step 4 makes Decision a per-row choice; the generator chose `fix` over `annotate` for rows where fixing was safer and cleaner than suppressing)
- **Budget counted:** no

### D3: Two tests changed because the code changes forced them

`tests/Support/ArrayRegistryTest.php`: the non-debug test asserted the removed log line. It now asserts only the sentinel and is renamed `test_unknown_key_returns_key_sentinel_when_not_debug`. A new test, `test_unknown_key_exception_message_escapes_the_key`, pins B052 (the esc_html on the thrown key).

`tests/ConfigLoaderTest.php::test_conflict_in_migrations_raises_error`: it now expects `&quot;hero&quot;` / `&quot;b&quot;` because the migration-conflict exception message is `esc_html()`'d (B027), which encodes quotes.

- **Classified as:** pre_approved (prompt: "If a test asserts the log call, adjust it and say so in the handoff"; Boundaries: "and the tests that your changes force")
- **Budget counted:** no

## Assumption Validation Log Audit

The spec's Assumption Validation Log carries seven rows (A1–A7). Phase 1 produced dev-tree evidence for A6; no row validates this phase, and every row remains Pending.

**A6: PCP REST/nonce + interpolated-table-name warnings are resolvable via justified `phpcs:ignore`**

The dev-tree evidence now exists for this row. The generator added 39 line-scoped `// phpcs:ignore <code> -- <reason>` annotations across the free plugin, with a caveat: two findings related to chained exception arguments (`$e` third argument to `RuntimeException`) appear as interim findings during testing but are not output-facing and remain annotated. Plugin Check 2.1.0 honours the annotations — B015, B032, B034 (ERROR-type findings) are absent from the fresh after-run with only the comment added. The generator tested this directly: `AssetLoader`'s `MissingVersion` annotation stayed during an interim run while the comment was on the wrong line and disappeared once moved to the argument line.

**Disposition:** Leave A6 `Pending`. Phase 5 (pds-5-2) is the validating phase for A6, where Plugin Check is run against the *packaged artifact*. The dev-tree evidence (annotations and their honoured state) feeds pds-5-2's validation. This task produces the evidence; pds-5-2 confirms it at the distribution boundary.

**Per-row reasons (other rows not covered this phase):**

- **A1** (theme directory-acceptable): A1 involves WP_Filesystem writes to the active theme, which is a Phase 2 concern (pds-2-3, StarterInstaller). Phase 1 (compliance) produces no evidence for A1.
- **A2** (custom page template safe default): A2 is also Phase 2 (pds-2-5, admin flow wiring).
- **A3** (guarded `page.php` find/replace): A3 is Phase 2 (pds-2-3, optional guarded path).
- **A4** (two sections convincing on stock theme): A4 is Phase 2 (pds-2-1/pds-2-5, bundled sections + browser test).
- **A5** (marketing + docs sites live): A5 is Phase 6, blocked until domains exist. Phase 1 produces no evidence for A5.
- **A7** (un-minified source satisfies #4): A7 validates at the wp.org human review gate (pds-6-3). Phase 1 produces no evidence for A7.

## Coordination Notes

COORDINATION-NOTE (closed: pds-5-2): [pds-1-4 → pds-5-2 / A6] Plugin Check honours line-scoped `// phpcs:ignore <code> -- <reason>` annotations, including on ERROR-type findings (rename, NonEnqueuedScript, OutputNotEscaped, ExceptionNotEscaped). The dev-tree evidence for A6 now exists (annotated findings and their correct honoring). Phase 5 (pds-5-2) will re-run Plugin Check against the *packaged artifact* to confirm the same safety holds at distribution time. (resolved: pds-5-2 confirmed 58 of 58 phpcs:ignore annotations honoured on the packaged artifact, A6 Confirmed; pcp-report.md § 6)

## Lessons Applied

- **sweep-table-in-handoff**: the generator provided one row per baseline row dispositioned to pds-1-4 (48 rows; B012 split into escape and chained-`$e` parts), an explicit row for B051 pds-1-3, explicit rows for zero pds-1-2 and zero escalate:human sets, rows for known items without baseline rows (json_encode sites, ClipboardTable, bootstrap globals), and 29 guard rows. Every row names the source of truth checked before deciding. The table is auditable and complete.

- **test-failures-never-out-of-scope**: Both validation gates (`make test` exit 0 with free 668 + premium 316; `make check-pot` exit 0) are green. Two red results that the code changes would cause (ArrayRegistry log assertion and ConfigLoader `&quot;` expectation) were identified from the diff and fixed in-scope before the validation run. The pre-existing `add_submenu_page(null)` deprecation was traced to its source and recorded rather than ignored.

- **handoff-runtime-read**: the generator located every baseline row by its identifier (lesson `handoff-runtime-read`), re-reading `AssetLoader.php` live after pds-1-3's `enqueueFonts()` edit to confirm line-number drift.

- **fix-all-errors**: all 48 baseline rows assigned to pds-1-4 are resolved; no `skip` rows; no rows left hanging with "needs a different approach" narrative.

- **out-of-scope-validation**: B045 and B046 (raw JSON annotations) are correctly annotated rather than broken by `sanitize_text_field` wrapping, which would corrupt the JSON. The reason states the real downstream path (json_decode → ConfigTransformer/SectionDataSanitizer). A scalar-payload caveat is recorded for pds-1-review.

- **agent-git-discipline**: the `Strings::DOMAIN` constant was removed once it had no remaining users; a stale comment reference in `AssetLoader.php` was corrected because the guard insertion made it wrong.

## Verification Summary

**Docker preflight:** `make ps` and `make ps SITE=free` showed both stacks running; nothing was started or stopped.

**Tests:** `make test` exit 0 (free 668 tests / 3301 assertions / 1 skipped; premium 316 / 1655). The single skip is the pre-existing `AssetLoaderTest::test_enqueue_yoast_integration_enqueues_when_wpseo_current`. No baseline exception was used.

**Pot check:** `make check-pot` exit 0 (both .pot files up to date). Free `.pot` diff sweep prints 15 `+#. translators:` lines and 8 `-msgid`/`+msgid` pairs (the B003 numbered-placeholder edits, pre-approved D1). Pro `.pot` and all other pro files unchanged.

**Guard completeness:** `rg --files-without-match "defined\('ABSPATH'\)" .../includes packages/sek-core/src -g '*.php'` printed only `sweep-done`. Placement verified: declare, namespace, use imports, then guard.

**error_log sweep:** `rg` over includes, section-editor-kit.php, and packages/sek-core/src printed only `sweep-done`.

**Plugin Check re-run:** All `pcp-baseline.md` command lines run verbatim against Plugin Check 2.1.0 / WordPress 6.9.1. Pass S and Pass R after-runs are byte-identical. Surviving findings are B004, B005, B044 (strip:pds-3-1) and B043 (readme:pds-4-2). No new finding outside the baseline.

**Annotation hygiene:** 39 `phpcs:ignore` hits, all line-scoped, each followed by ` -- <reason>`. No `phpcs:disable`. Every changed PHP file passes `php -l`.
