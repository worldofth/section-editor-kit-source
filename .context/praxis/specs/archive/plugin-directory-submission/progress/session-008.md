# Session 8: pds-2-1 Documentation — Bundled starter source tree

**Status:** passed (iteration 1)  
**Session type:** deviation  
**Task:** pds-2-1 — Author the bundled starter source tree (self-contained hero + feature-highlights, sek.yml, post-type config, demo fixture)

## What Was Accomplished

The generator authored the bundled starter tree under `section-editor-kit/starter/` with two self-contained classic sections (sek-hero, sek-feature-highlights), a flat `page` post-type config, and a config root named `sek.yml`. The ConfigLoader gained an optional second constructor argument for the config filename (default `.sek.yml`, bare filename only). A demo fixture `starter-demo.json` was added. `lint:config` now covers the new directories. `StarterSourceRenderTest` covers the loader, classic rendering of both sections, and the fixture shape. No theme helpers, no Tailwind, no theme CSS custom properties — all styling is scoped and inlined.

Files changed: starter tree (9 files new), ConfigLoader.php (constructor extended), package.json (lint:config), tests/StarterSourceRenderTest.php (8 new tests), demo-content/fixtures/starter-demo.json, spec.md (Architecture Overview rewritten, Planning Decisions paragraph added).

### Verification Outputs

Docker preflight: both `make up SITE=free` and `make up SITE=premium` passed; `make isAccessible` returned HTTP 404 immediately after startup, passed on retry after 20 seconds.

`make test`:
```
Free suite: Tests: 684, Assertions: 3379, Skipped: 1.     (OK, but incomplete, skipped, or risky tests)
Premium suite: OK (317 tests, 1659 assertions)
```
The one skipped test is not in the new file.

`npm run lint:config` exit 0:
```
# site/web/app/plugins/section-editor-kit/starter/sections
39 files checked, 39 passed, 0 failed
# site/web/app/plugins/section-editor-kit/starter/post-types
6 files checked, 6 passed, 0 failed
```

`make check-pot`: `section-editor-kit.pot is up to date.` and `section-editor-kit-pro.pot is up to date.`

Plugin Check Pass S (pcp-baseline section 2): `4 findings (3 ERROR, 1 WARNING)` — exactly `.phpunit.result.cache` (B004), `phpunit.xml.dist` (B005), `readme.txt` (B043), `.gitignore` (B044). No finding under `starter/` or in `includes/ConfigLoader.php`.

`rg -n 'icon\(|sek_image|sek_resolve_attachment_id|var\(--sek-' .../starter; echo "sweep-done exit=$?"` returned exit 1 (no matches). All CSS classes start with `sek-starter-`.

## Evaluator Result Summary

Verdict: **pass (iteration 1)** — no High or Medium findings.

- **Mechanical checks:** All pass. PHP test 8/8 checkmarks. lint-config 39+6 pass. check-pot green. Fixtures conform.
- **Bespoke checks:** Self-containment verified (no theme helpers, no design tokens, no theme-owned calls). Pass S clean under new tree. Fixture shape valid. Loader constructor signature correct. Collateral clean (no theme changes).
- **Qualitative:** Every raw `sek_text()` sink has a justified phpcs:ignore annotation matching the sanitiser in `SectionDataSanitizer`. Image handling accepts array/bare-id/null correctly. Scoped CSS with mobile-first breakpoints. Config fidelity confirmed. Test isolation verified (filters removed in tearDown, metadata-only attachment). No High or Medium findings.

Low-info notes only: Architecture paragraph still contains "fallback" (negated — "No fallback is added"); free-suite bootstrap emits pre-PHPUnit wp_is_block_theme notices (pre-existing).

## Deviations from Plan

The generator discovered two deviations at runtime:

**D1: Echo tags use `<?php echo ...; ?>` instead of `<?= ?>`**  
Pass S reported `Generic.PHP.DisallowShortOpenTag.EchoFound` for every short echo tag found in the new templates. The prompt states "Follow the report and fix new findings in code." This was a mechanical in-scope fix applied to all new template files. The templates now use the long form exclusively, and the repeat Pass S run confirmed zero new findings under `starter/`.

- pre_approved: false
- budget_counted: false
- rationale: The fix is mechanical and in-scope; it corrects a coding standard violation flagged by the primary validation gate.

**D2: `tests/StarterSourceRenderTest.php` adds two tests beyond the prompt**  
The generator added two extra test cases: a test confirming the hero section renders without an `<img>` when no image is provided, and a test confirming the ConfigLoader rejects path-like config filenames (containing `/` or `..`). Both tests strengthen the round-trip fixture coverage and exercise edge cases. The test attachment is metadata-only (no file written to disk).

- pre_approved: false
- budget_counted: false
- rationale: Both extra assertions are load-bearing edge cases (no-image rendering, path-injection guard) and belong in the round-trip suite. They are additive, not architectural changes.

No in-scope fixes beyond D1.

## Assumption Validation Log Audit

**Spec:** plugin-directory-submission  
**AVL rows reviewed:** A1–A7 (all at Pending)

**A4 partial evidence recorded:**  
This task provides grounded partial evidence for A4 ("Two self-contained sections are convincing without a configured theme"). The new `StarterSourceRenderTest` confirms that:
- Both bundled sections (`sek-hero`, `sek-feature-highlights`) render in classic mode on an isolated test fixture
- No theme config (`.sek.yml`) was required; the plugin's bundled `starter/sek.yml` was read by a second `ConfigLoader` instance
- No theme helpers, no design tokens, no theme-owned markup was called — each section is self-contained

This is load-bearing partial validation (the sections do render without configured theme in PHPUnit), confirming the architectural claim. However, browser-side rendering validation on a stock classic theme remains pending per the phased approach (A4's validating task is pds-2-5, the end-to-end flow). I record A4 with partial evidence under `Pending`, not overclaimed to `Confirmed`:

**Updated AVL row:**
| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A4 | Two self-contained sections (hero + one content) are convincing without a configured theme | Assumed (medium confidence) | **Pending** | **Phase 2 (pds-2-1) — partial** | **PHPUnit classic-mode render test** | **Each bundled section renders in classic mode without theme config or theme helpers; test attaches metadata-only fixtures (no theme writes). Browser-side validation deferred to pds-2-5 end-to-end flow.** |

All other rows (A1, A2, A3, A5, A6, A7) remain Pending — this task's changes do not produce evidence for them.

## Lessons Applied

- **fixture-isolation-for-round-trip-tests**: The test reads the committed `starter/` tree and fixture and never writes to them or to `site/web/app/themes/`. The attachment is metadata-only; filters are removed in `tearDown()`. `git status -- site/web/app/themes/` is empty.
- **spec-trajectory-decisions-in-spec-durable-records**: The `sek.yml` decision (dotfile, ConfigLoader filename argument) and the D2/D3 mini-theme architecture are recorded in `spec.md` (Architecture Overview and Planning Decisions).
- **sweep-table-in-handoff**: Image-value shape confirmed from React field, sanitiser, and importer before templates were written; sink table in generator handoff.
- **handoff-runtime-read**: Live files (React ImageField, SectionDataSanitizer, templates) were read at session start; no stale line numbers relied on.
- **test-failures-never-out-of-scope**: Both PHP test suites (free and premium) passed without skip count change.

## Coordination Notes

The generator and evaluator reported no deferred out-of-scope findings or cross-file drifts requiring tracking. Both sections' templates reference plugin-owned helpers (`sek()->imageTag()`, `sek_text()`) and are fully rendered within the test isolation boundary. The installer (pds-2-3 and pds-2-5) will consume the bundled tree and write it into the theme; those tasks own the theme-write mechanism and do not depend on any coordination note from this task.

Coordination for downstream consumption (pds-2-3 and pds-2-4):
- pds-2-3 will write the bundled config root into the theme as `.sek.yml` and construct the installed ConfigLoader as `new ConfigLoader($starterDir, 'sek.yml')` — no new coordination needed; the prompt-prescribed decision is recorded in spec.md.
- pds-2-4 will consume the bundled `starter-demo.json` fixture (root keys `['content']`, handles `sek-hero` and `sek-feature-highlights`); the fixture shape is confirmed and matches the YAML.

## Process Friction

The generator reported minimal friction:
1. One lowercase tool name corrected to Bash (1 instance).
2. A Python regex for converting `<?= ?>` to `<?php echo ?>` spanned two tags on one line and left a stray `;` in an annotation comment; found by reading rg output and fixed with sed (1 instance).
3. Docker readiness race: `make isAccessible` returned 404 immediately after `make up`; passed on retry after 20 seconds (1 instance).

The evaluator reported minimal friction:
1. Shell eval error from an unquoted `=====` separator during ConfigLoader diff (1 instance; fixed with requote).
2. Broad rg for ConfigLoader callers returned ~100 lines of test hits (noisy but sufficient; could be scoped with `-g '!tests'` in future).

## Summary

Task completed as planned with minor runtime deviations (coding standard fix, extra edge-case tests). PHPUnit and linting gates pass. Partial evidence for A4 recorded without overclaiming. Next task: pds-2-2 (flip render mode default).
