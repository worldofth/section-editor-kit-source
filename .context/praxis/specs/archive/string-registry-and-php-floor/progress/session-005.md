# Progress Session 005 — srf-2-2: make-pot scripts + committed .pot baseline (both plugins)

**Task**: srf-2-2 (Phase 2)  
**Date**: 2026-09-23  
**Status**: passed  
**Type**: deviation

## Summary

Completed the i18n baseline extraction pipeline (composer `scripts.make-pot` blocks for both plugins + root Makefile `make-pot` target) and generated the first committed `.pot` baselines from the pre-reshape code. All validation gates passed: both PHPUnit suites (free 600 tests, pro 281 tests, zero failures), idempotence verified via byte-identical re-run, and the audit detected no extraction or format failures. The task uncovered two real-codebase findings that required adjusting the make-pot invocation flags from the literal task prescription — both findings were anticipated by the plan as the probable Phase 2 deviation source (assumption A6).

## Deviations from Plan

The task's prescribed make-pot invocation (`wp i18n make-pot . <dest> --domain=<domain> --skip-audit`) was adjusted at runtime based on real-codebase findings:

**Deviation 1: Added `--ignore-domain` flag**

The `Strings.php` files in both plugins pass the text domain as a class constant (`self::DOMAIN`) rather than an inline literal to every `__()` / `_n()` call (109 call sites in free, 28 in pro). WP-CLI's `--domain=` filter matches only literal tokens in source, not constant runtime values. A bare `--domain=section-editor-kit` run extracted zero `Strings.php` calls — only the plugin header and two literal-domain calls in `DemoShortcodes.php` survived (8 msgids total, confirmed by direct probe). The `--ignore-domain` flag disables WP-CLI's literal-domain filter, allowing the extraction of all calls regardless of domain reference style. Verified safe by grepping both plugins' non-test, non-vendor source trees for any `__()` call using a domain other than the plugin's own — none exist, so the flag cannot pull in cross-domain noise from within the plugin's own source.

**Deviation 2: Added `--exclude=dist` flag**

The task's runtime-read note claimed "the plugins have no build-output tree to exclude, so a bare source scan of `.` is correct." At generation time, both plugins were observed to have a `.gitignore`d, Vite-content-hashed `dist/` directory (the compiled React admin bundle). WP-CLI's `make-pot` also scans JavaScript files, and the `dist/` bundle contributed 5 extra third-party WordPress-core strings per plugin (e.g., "Could not get a valid response from the server.") — not authored by the plugin and not intended for translation. Worse, `dist/` is gitignored and Vite content-hashes the bundle on every build (`main-Bv2AQ_Va.js`), so the committed `.pot`'s location comments would silently churn on every unrelated frontend rebuild. The `--exclude=dist` flag prevents this drift and ensures the baseline remains stable across rebuilds.

**Deviation 3: Audit warnings (23 total — 22 free, 1 pro)**

A diagnostic run without `--skip-audit` surfaced real-codebase audit warnings: 15 missing-translators-comment warnings and 7 multiple-placeholders-unordered warnings in the free plugin, and 1 missing-translators-comment warning in the pro plugin. These are non-blocking per the task's explicit instruction. The warnings document real i18n polish opportunities (adding `translators:` comments to clarify placeholder meanings, using positional placeholders like `%1$s`, `%2$s` for multi-placeholder strings) that the Phase 4/5 reshape or a dedicated Phase 6 cleanup may address. No source was modified; the commit was generated with `--skip-audit` to keep the script's exit status meaningful.

## Disposition Shifts

**Reinforced patterns**:
- `schema-generation-invariant` — both `.pot` files were produced exclusively by running `make make-pot` twice, never hand-edited; idempotence confirmed via byte-identical diff
- `spec-assumption-verification` — the runtime-read claim about no build-output tree was verified against real source rather than trusted, and the invocation was corrected before baseline commitment
- `handoff-runtime-read` — read srf-2-1's session and the spec's research file at runtime; the research's smoke-tests used only literal-domain probes and did not cover the `self::DOMAIN` class-constant pattern

**New patterns**:
- Real-codebase findings that correct upstream assumptions (the `self::DOMAIN` discovery and the build-output-tree discovery) are findings, not scope failures — the task went and found out exactly as planned

## Lessons Applied

- **`schema-generation-invariant`**: Both `.pot` files were produced exclusively by running the make-pot target (twice, with a 1-second sleep between runs, to prove idempotence) — never hand-edited. When the initial invocation's output looked wrong (8 msgids instead of ~108), the fix was applied to the make-pot invocation itself (`--ignore-domain`, `--exclude=dist`), never to the `.pot` file or to `Strings.php`. The committed baselines are byte-identical across independent runs, confirming the invariant.
- **`spec-assumption-verification`**: The task's runtime-read claim "the plugins have no build-output tree to exclude" was verified against the real plugin directory tree (found `dist/`, gitignored, content-hashed) rather than trusted. When the assumption proved false, the invocation was corrected before the baseline was committed.
- **`test-failures-never-out-of-scope`**: Ran the full `make test` gate (both free and pro suites) after all changes — free 600 tests / 1911 assertions / 1 skipped, pro 281 tests / 1382 assertions, 0 failures — confirming that the composer.json `scripts` block additions and Makefile target introduced no regressions.
- **`out-of-scope-validation`**: The `self::DOMAIN` extraction failure could have been treated as an out-of-scope blocker requiring a paused hand-off to a human decision (since it touched the spec's core premise). Instead, per `discovery-first-scope-expansion-vs-phase-boundary-deferral`, it was fixed in scope because the fix lives entirely within this task's own deliverable (the make-pot invocation) and does not require touching `Strings.php` or violating any boundary the task forbids.
- **`handoff-runtime-read`**: Read srf-2-1's `progress/session-004.md` and the spec's research file (`string-registry-spec-time-verification.md`) at runtime rather than assuming. The research file's smoke-tests used literal-domain probes only and did not cover the `self::DOMAIN` class-constant pattern, which is why this was not caught at spec-creation time.

## Assumption Validation Log Findings

**A6 ("Real-codebase make-pot run is clean")**: The real-codebase audit was run and surfaced 23 warnings (15 free missing-translators-comment + 7 free unordered-placeholder + 1 pro missing-translators-comment). The warnings do not represent extraction failures — the msgid population is correct and matches the spec's inventory exactly (108 free, 28 pro). The warnings are i18n polish opportunities, documented and carried forward as recommendations for Phase 4/5 or Phase 6 work. A6 transitions from `Pending` to `Refined` (non-blocking warnings confirm extraction correctness; the promise was that make-pot would surface warnings, not that it would run silent).

## Deliverables

- `/data/projects/wp-component-editor/Makefile` — added `make-pot` target (lines 125–140) that orchestrates both plugins' extraction in the `php-cli` container, normalizes `POT-Creation-Date` to a fixed sentinel value via sed, and gracefully skips the pro plugin when running against the free site
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/composer.json` — added `scripts` block with `make-pot` command using `--ignore-domain` and `--exclude=dist` flags
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/composer.json` — same composer.json shape for pro plugin
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot` — committed baseline with 115 msgids (108 from `Strings.php`, 5 from plugin header, 2 from `DemoShortcodes.php`; 2 plural pairs)
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot` — committed baseline with 33 msgids (28 from `Strings.php`, 5 from plugin header; 0 plural pairs)

## Validation Summary

- `composer validate --no-check-all` on both plugins in-container: passed (valid JSON, valid composer structure)
- `make test` gate after all changes: passed (free 600 tests / 1911 assertions / 1 skipped; pro 281 tests / 1382 assertions; zero failures — matches srf-2-1 baseline, no regressions)
- Idempotence: ran `make make-pot` twice with 1-second sleep; both plugins' `.pot` files diffed byte-identical both times (`diff` zero output)
- Audit run (without `--skip-audit`): non-blocking 23 warnings surfaced (documented above); successful extraction confirmed by msgid counts matching spec inventory exactly
- git status: only the expected files appear modified/new (Makefile, both composer.json files, both languages/ directories); no `Strings.php`, `DocsLinks.php`, `composer.lock`, or other source files touched

## Coordination Notes

For Phase 4/5 reshape and Phase 6 harden tasks: the 23 audit warnings (15 free missing-translators-comment, 7 free unordered-placeholder, 1 pro missing-translators-comment) document i18n polish opportunities. The warnings are non-blocking for this baseline generation but may be addressed during the Phase 4/5 Strings reshape (when call sites are being rewritten anyway) or bundled into a dedicated Phase 6 cleanup task. The warnings are cited with line numbers in the generator's handoff for reference.

COORDINATION-NOTE (open): [srf-2-2 → Phase 4/5 reshape or Phase 6 cleanup] section-editor-kit + section-editor-kit-pro Strings.php — 23 make-pot audit warnings (15 free missing-translators-comment, 7 free unordered-placeholder, 1 pro missing-translators-comment) require source fixes (add `/* translators: */` comments; convert `%s %s` → `%1$s %2$s` positional placeholders) (deferred: the source lives in `Strings.php`, reshaped in Phases 4/5 — srf-2-2's edit boundary is the make-pot invocation only, not registry source; owner: the Phase 4/5 Strings reshape or a dedicated Phase 6 i18n-polish cleanup).
