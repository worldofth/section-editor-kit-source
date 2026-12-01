## Session 1 - 2026-10-02

### Task: pds-1-1 - Plugin Check install + baseline report
**Status**: passed
**Complexity**: medium

### What was done

Plugin Check 2.1.0 was installed as a dev-only dependency (`composer require --dev wpackagist-plugin/plugin-check:2.1.0`) and pinned exactly in `site/composer.json` and `site/composer.lock`. The tool was activated on the free `section-editor-kit` plugin and run against the development tree to produce a frozen inventory of all findings in `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md`.

A comprehensive baseline report was produced by running Plugin Check's static pass (Pass S), runtime pass (Pass R), category-filtered runs for each of the five categories, and a sek-core-specific pass (Pass C) that checks the `packages/sek-core/src/` files by copying them into a throwaway stub directory inside the container. Each command line was re-run once to verify output stability (determinism verified; byte-identical output reproduced).

The baseline report froze the findings in a 53-row disposition table, one row per check code per file per disposition. Every finding from Pass S/R and Pass C is attributed to exactly one row. The table is the canonical audit surface for the compliance phase; every disposition row carries a reason explaining the proposed resolution path and validation approach.

Files changed:
- `site/composer.json` — added `"wpackagist-plugin/plugin-check": "2.1.0"` to `require-dev` (line 50).
- `site/composer.lock` — updated to reflect the new dependency (20-line addition/modification, only the plugin-check entry and content-hash changed).
- `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` — new file; the frozen baseline report.
- `.context/praxis/specs/plugin-directory-submission/tasks/pds-1-1/handoffs/` — generator and evaluator handoffs plus process reflections (7 handoff files across two iterations).

No production code or plugin source was edited. No finding was fixed. The plugin payload (`site/web/app/plugins/plugin-check/`) lands on disk but is gitignored by `.gitignore:2`.

### Headline findings

The free plugin dev tree reports a total of **268 findings** across two passes:

- **Pass S (static) + Pass R (static + runtime)**: 266 findings (188 ERROR, 78 WARNING). Pass R output is byte-identical to Pass S because the free plugin enqueues no front-end assets, so the five runtime checks execute but report nothing.
- **Pass C (sek-core, `packages/sek-core/src/`)**: 2 findings (1 ERROR ExceptionNotEscaped, 1 WARNING error_log). The sek-core files are hidden from Pass S/R by the automatic `vendor` exclusion and must be checked separately.
- **`plugin_repo` category errors: 188** (every ERROR in Pass S/R belongs to `plugin_repo`). This is the directory-compliance category and the load-bearing gate.

Per-category overlaps (Pass R with category filter):
- general: 131 ERROR, 0 WARNING
- plugin_repo: 188 ERROR, 69 WARNING
- security: 43 ERROR, 24 WARNING
- performance: 1 ERROR, 9 WARNING
- accessibility: 0 ERROR, 0 WARNING

### Disposition tally (53 rows, 268 findings)

| Disposition | Rows | Findings |
|---|---|---|
| fix:pds-1-4 | 30 | 189 |
| annotate:pds-1-4 | 18 | 74 |
| strip:pds-3-1 | 3 | 3 |
| fix:pds-1-3 | 1 | 1 |
| readme:pds-4-2 | 1 | 1 |
| (all others) | 0 | 0 |

No row is dispositioned to `fix:pds-1-2`, `defer:pds-6-1`, `escalate:human`, or `out-of-scope`. Plugin Check 2.1.0 does not report the free-build upsell strings, the Google Fonts CDN remoteness (only the unversioned enqueue warning B051), the `SEK_DOCS_BASE_URL` placeholder URL, or any prefixing findings (the check hard-codes WARNING severity and infers an empty prefix list for this plugin, so it is vacuous here). Those findings remain owned by their respective tasks even though this tool is silent.

### Prefixing analysis

The installed `Prefixing_Check` (a `plugin_repo` category check) reports nothing for the `section-editor-kit` plugin. The check runs the `WordPress.NamingConventions.PrefixAllGlobals` sniff and hard-codes its results to WARNING severity. The accepted prefixes are inferred from the plugin's own symbols: `Prefix_Scanner::load_files()` over the plugin's non-excluded PHP files returns an empty list, so the sniff is not configured and reports nothing. This is not a pass — it is vacuous (the check does not run with an empty prefix list). Consequence: there is no baseline row for the unprefixed bootstrap globals (`$configLoader`, `$postMeta`, etc.) and no `escalate:human` row. Whether the wp.org reviewers accept the short `sek` prefix is a manual-review question.

### Coverage gaps

The baseline report documents three structural gaps:

1. **sek-core hidden from Pass S/R.** The five `packages/sek-core/src/` files are excluded by the default `vendor` exclusion (which also catches `vendor/section-editor-kit/sek-core` in the dev tree). Pass C (sek-core-specific pass) covers them: B052 (ArrayRegistry.php:49, ExceptionNotEscaped ERROR) and B053 (ArrayRegistry.php:52, error_log WARNING). Phase 5 re-runs the packaged artifact with sek-core materialised as real files and verifies no new findings.

2. **Dev-only directories excluded.** `tests/`, `bin/`, `cli/`, `docs/` are excluded by the `--exclude-directories` flag in all passes. Running without the exclusion reports findings in test files, which are out of scope by construction. The packaging step must not ship these directories.

3. **Environment hazard (not a finding).** The free plugin's dev `vendor/` carries `nikic/php-parser` 5.8.0, while Plugin Check bundles 4.19.5. Isolated single-check runs of `direct_file_access` or `prefixing` crash with `ParserFactory::create()` undefined unless `--skip-plugins=section-editor-kit` is added. The full passes are unaffected (byte-identical with and without the skip). Use the full-pass command lines for comparisons.

### Decisions and reasoning

The baseline approach prioritised determinism and completeness: rather than sampling, every check and category was run explicitly and attributed. The 53-row granularity (one row per check code per file per disposition) allows pds-1-4 to sweep row-by-row without re-reading JSON, and pds-3-1 to know exactly which files to strip. The sek-core pass was added as a third pillar (Pass S, Pass R, Pass C) to avoid false omissions: while Phase 5 re-validates the packaged artifact, the presence of two sek-core findings in the baseline gives pds-1-4 visibility into the compliance gap it must close.

The table is frozen (immutable by design) and serves as the canonical control surface for all downstream phases. Rows are dispositioned to the tasks that own them, and each disposition row carries a reason specific enough that pds-1-4, pds-1-3, pds-3-1, and pds-4-2 can sweep independently without requiring re-interpretation.

### Validations

- **Mechanical:** Composer install and Plugin Check registration successful. Free site activation confirmed. All test suites green (free: 665 tests, 1 skipped; premium: 314 tests).
- **Reproducibility:** Every command line re-run once; output byte-identical to the saved baseline. Pass S and Pass R output identical (runtime checks report nothing for the free plugin). Per-category and per-check attribution verified manually against the JSON output.
- **Completeness:** Script-compared the reproduced Pass R JSON (266 items, 43 file+code groups) against the 53-row table. Every group appears; per-group finding counts and line sets match; table total 268 = 266 + 2. Zero missing, zero extra. Every row's message matches the JSON verbatim (HTML entities decoded).
- **Determinism:** All recorded command lines are deterministic. Repeated runs over multiple sessions return identical output.

### Lessons Applied

**`verify-framework-specifics-against-installed-source`** — The plugin version came from `composer show -a`, not memory. Every flag and behaviour was taken from the installed `wp help plugin check` and the plugin's own source (`Plugin_Check_Command`, `CLI_Runner`, `Prefixing_Check`, `Prefix_Scanner`). This corrected three plan hypotheses: `--categories` takes a value despite the help synopsis; plain `json` omits the file name (fixed via `--format=strict-json`); and runtime checks do not register without the early `--require`. This lesson's discipline was critical: reading the installed source prevented false omissions and misattributed command-line shapes.

**`test-failures-never-out-of-scope`** — `make test` was run after the composer change; both free and premium suites remain green. The `direct_file_access` crash in isolated single-check runs (php-parser version clash in the dev tree) was investigated to root cause, shown not to affect the full passes via byte-identity verification, and documented in the coverage gaps section. The deviation (the presence of the dev-tree php-parser version) was not left as an unexplained failure but was understood and recorded so Phase 5 does not repeat the misstep.

### Assumption Validation Log audit

The baseline report does not move any rows in the AVL because pds-1-1 produces dev-tree evidence that is necessary but not sufficient for each validation. Specifically:

- **A1** (Writing config/templates to theme via `WP_Filesystem` is directory-acceptable): No change. This is a workflow assumption tested in Phase 2 (the install flow itself) and Phase 5 (Plugin Check against packaged artifact). pds-1-1 contributes zero evidence.
- **A2** (Custom page template is the safe default render invocation): No change. Evidence comes from Phase 2 browser testing.
- **A3** (Guarded `page.php` edit passes human review): No change. Evidence comes from human review at Phase 6.
- **A4** (Two self-contained sections are convincing): No change. Evidence comes from Phase 2 browser testing and Phase 5 against the packaged artifact.
- **A5** (Marketing + docs sites are live before submission): No change. Evidence comes from the pre-submission checklist (Phase 6). pds-1-1 contributes zero evidence.
- **A6** (Plugin Check REST/nonce + interpolated-table-name warnings are resolvable via `phpcs:ignore`): No change, deferred to Phase 5. pds-1-1 produced evidence of the warnings themselves (B006, B016, B024, B025, B035, B036, B037–B040, B045–B049; these are the candidate rows for annotation). Whether `phpcs:ignore` is honoured and whether the reasons are justified must be validated by re-running Plugin Check in Phase 5 (pds-5-2) against the packaged artifact after pds-1-4's annotate edits.
- **A7** (Un-minified source-in-plugin satisfies guideline #4): No change. Evidence comes from human review at Phase 6.

### Coordination Notes

COORDINATION-NOTE (closed: phase-1-review): [pds-1-1 → pds-1-4] pcp-baseline.md — 30 fix rows (189 findings) dispositioned fix:pds-1-4; 18 annotate rows (74 findings) dispositioned annotate:pds-1-4. pds-1-4 owns the row-by-row sweep, including the five sek-core findings (B052 ExceptionNotEscaped, B053 error_log).

COORDINATION-NOTE (closed: phase-1-review): [pds-1-1 → pds-1-3] pcp-baseline.md — B051 (AssetLoader.php:85, MissingVersion on sek-fonts enqueue) dispositioned fix:pds-1-3 because this finding disappears when the Google Fonts CDN enqueue is removed.

COORDINATION-NOTE (closed: pds-3-1): [pds-1-1 → pds-3-1] pcp-baseline.md — 3 strip rows (3 findings) dispositioned strip:pds-3-1: B004 (.phpunit.result.cache), B005 (phpunit.xml.dist), B044 (.gitignore). The packaging step must exclude these dev/VCS files. (resolved: pds-3-1 — scripts/package-free.mjs strips phpunit.xml.dist and .gitignore as tracked plugin-root entries and .phpunit.result.cache by STRIP_TOP_LEVEL plus the hard-exclude belt; evaluator Phase 3 step 3 found all three absent from the unzipped artifact)

COORDINATION-NOTE (closed: pds-4-2): [pds-1-1 → pds-4-2] pcp-baseline.md — B043 (readme.txt, outdated_tested_upto_header) dispositioned readme:pds-4-2. The `Tested up to: 6.7` metadata is behind the current WordPress release (7.1 per Plugin Check's API lookup at run time). The readme owner must update this; pds-4-2 should take the target from a fresh run before submission. (resolved: pds-4-2 set `Tested up to: 7.1` in readme.txt; the Plugin Check Pass S rerun no longer reports B043)

Self-grep verification: `rg -n 'COORDINATION-NOTE \(open\)' /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/progress/session-001.md` returned 4 matches (4 open notes carried).

### Next action

The baseline is now stable and serves as the control surface for the compliance phase. pds-1-2 (upsell gating) and pds-1-3 (fonts) proceed independently, as they are not in the critical path (Plugin Check reports nothing for them). pds-1-4 (PHP compliance) owns the 30 fix rows and 18 annotate rows; it runs after pds-1-3 and pds-1-4's own analysis. Phase 5 (pds-5-2) re-runs Plugin Check against the packaged artifact and verifies the `plugin_repo` error count reaches zero and that the annotate rows' `phpcs:ignore` annotations are honoured.

