# Review: srf-3-review — Phase 3 (DocsLinks → keyed array)

You are the code-review step for Phase 3 of the `string-registry-and-php-floor` spec. Produce a structured review report as your handoff artifact.

## Adopt the base methodology

This prompt adapts `.context/praxis/templates/review/phase-review.md`. Read that template first and follow it in full — its Context Loading Procedure, Analysis Dimensions, severity scheme (`C1`/`H1`/`M1`/`L1`), open-coordination-note sweep, and especially its **Output Format**. The report's three-section spine is non-negotiable and you must reproduce it verbatim:

- The four pre-spine headers: `## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`.
- `## Section 1: Code Findings` (with `### Critical/High/Medium/Low` and `### Process Observations`).
- `## Section 2: Lesson Recommendations` (with `### Prescribed vs Applied Analysis` and `### Suggested Actions`).
- `## Section 3: Template Catalogue Recommendations` (with `### Task Design Assessment`, `### Manifest Summary`, `### Pattern Observations`, `### Specific Recommendations`).
- The Phase 3-specific appendix (below) under a single `## Phase 3-Specific Analyses` heading, placed AFTER Section 3 and BEFORE the Recommendation.
- The final `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Section 2 and Section 3 keep their headings even when the finding is "none". Do not collapse the spine into a flat findings list.

## Template variables (resolved)

- `{{spec_name}}` = `string-registry-and-php-floor`
- `{{phase_number}}` = `3`
- `{{phase_title}}` = `DocsLinks → keyed array`
- `{{spec_path}}` = `.context/praxis/specs/string-registry-and-php-floor`

The phase contains one implementation task: `srf-3-1` (convert `DocsLinks` to the array + trait shape; update all call sites, the 11 `Strings.php` docblock references, and `DocsLinksTest`). Save the report to `{{spec_path}}/reviews/phase-3-review.md`.

## Why this phase carries extra review weight

Phase 3 is the spec's **first reshape** and an explicit review trigger: the array + `entries()` + `ArrayRegistry`-getter + `DocsLinks::get('key')`-call-site shape landed here is the pattern Phases 4–5 mirror across the 136-string `Strings` classes. A defect in the *shape* (not just this task's slugs) propagates. Review it as a pattern-setter — ask not only "is DocsLinks correct?" but "is this the shape a Phase-4 author should copy?".

## Phase 3-specific focus areas

Layer these onto the base methodology's Analysis Dimensions. They are Section 1 findings if they surface a defect; otherwise confirm them under `## What's Good` / `## Changes Overview`.

- **Trait consumption correctness (srf-3-1).** `DocsLinks` `use`s `SEK\Core\Support\ArrayRegistry` (fully-qualified, reached via `use` from `namespace SEK`), implements `protected static function entries(): array` returning the array **built at call time** (not a `const`, not a cached `static $x` — `rg -n 'static \$' includes/DocsLinks.php` returns nothing), and does NOT reimplement `get()`. A memoized `entries()` is a High finding (it would freeze values and, propagated to the i18n `Strings` reshape, cause locale-switch staleness — the exact trap the trait was built to avoid).
- **`refactors-replace` applied.** All 15 `public static function` registry methods are removed — no shim, no dual path, no commented-out method "for reference". A single surviving old method is a High finding: the refactor must be a clean cut. Confirm by reading `DocsLinks.php` (only `entries()` and the trait `use` remain) and by the completeness sweep below.
- **Completeness sweep = zero, including docblocks (`enumerate-then-reconcile-for-completeness-contracts`).** Run the inventory-independent sweep yourself; do not trust the handoff's count alone: `rg -nP 'DocsLinks::(?!get\b)\w+\(' -g '*.php'` must return **zero matches (exit 1)** across free + pro, production + tests + the 11 `Strings.php` docblock references. A surviving executable old-form call site is a High finding (it fatals now that the method is gone); a surviving `Strings.php` docblock is a Medium finding (the completeness claim did not land in the greppable artefact — the precise failure mode the prescribed lesson guards). Pair with `rg -n 'DocsLinks::get\(' -g '*.php'` to confirm the getter form landed.
- **Byte-identical slug parity.** The 15 keys are retained verbatim (DocsLinks is out of srf-2-3's naming-convention scope — no renaming) and every slug value is byte-identical to the pre-conversion method return. The rewritten `DocsLinksTest` assertions (getter form, unchanged expected literals) are the guard — confirm the expected strings were NOT altered (the diff should change only the call form, never the expected value). Build the parity table in the appendix.
- **`fieldTypeAnchor` is the one closure.** It is stored as a `\Closure` (`fn (string $type) => 'reference/field-types-catalogue/#' . $type` or equivalent) and resolves via `DocsLinks::get('fieldTypeAnchor', 'map')` at its call sites (free `DocsHelpTabs.php`, `Settings.php`, the test). The other 14 entries are plain constant strings. A constant turned into a closure, or `fieldTypeAnchor` left as a string (breaking the one-arg call), is a Medium finding.
- **`.pot` byte-identity (non-i18n guard).** DocsLinks has no gettext call, so regenerating the baselines must leave `section-editor-kit.pot` and `section-editor-kit-pro.pot` byte-identical. If the stack is up, regenerate-and-diff (see Validation); a diff is a High finding (an accidental `__()`/`esc_html__()` wrap on a slug). If the stack is down, statically confirm `rg -n "__\(|esc_html__\(|esc_attr__\(|_e\(|_n\(|_x\(" includes/DocsLinks.php` returns nothing.
- **Class docblock accuracy.** The class-level docblock describes the new array + strict-getter shape, not the deleted "Mirrors the Strings.php static-method convention" framing, and preserves the "verify slugs against the live docs sidebar / built catalogue" provenance guidance. A docblock still describing the removed method shape is a Low finding.
- **Scope containment.** The diff touches only `DocsLinks.php`, its call sites (free AdminPages / DocsHelpTabs / Settings, pro DocsHelpTabs), the 11 `Strings.php` docblocks, and the four test files. Any edit to `Strings.php`'s actual string methods, the `ArrayRegistry` trait, or the `.pot` files is a finding.

## Assumption Validation Log check

Per the base methodology, check spec.md's Assumption Validation Log. This phase bears on:
- **A6** ("Real-codebase make-pot run is clean") — Phase 2 already refined A6. Phase 3's byte-identical `.pot` outcome reinforces that the extraction pipeline is stable across a registry reshape, but does not itself close a new row. Confirm the doc-step did not overclaim a row edit; flag a Medium finding only if it narrated a `spec.md` edit that `git diff -- {{spec_path}}/spec.md` shows did not land.
- **A4** ("Per-domain grouping resolves all role-name collisions") — NOT exercised here (DocsLinks keeps its keys; no renames exist yet). A4 correctly stays `Pending`; flag only if the doc-step overclaimed it.

## Validation

Run the validation the phase's code task gates on — `php-test` (`make test`, per `.context/praxis/config/commands.json`) — with the Docker preflight, and record the result in `## Validation Results`. `make test` runs BOTH suites (the premium suite via `WP_TESTS_LOAD_SEK_PRO=1`); confirm the aggregate `OK (N tests, M assertions)` line is green with both suites run — the rewritten `DocsLinksTest` / `DocsHelpTabsTest` (free + pro) / `AdminPagesTest` / `SettingsTest` assertions are the right-string-right-place guard. Mark the TypeScript checks (type-check/lint/build) and browser not-applicable.

If the stack is up, independently regenerate-and-diff the `.pot` files (`make make-pot` then `git diff -- '**/languages/*.pot'`) and confirm both are byte-identical; restore any regenerated file afterward (`git checkout -- '**/languages/*.pot'`, noting a sandbox denial if it occurs). Run an open-coordination-note sweep (`rg 'COORDINATION-NOTE \(open\)'` across the spec's progress sessions) and disposition any that appear — srf-2-2 may have opened one for an i18n audit warning owned by a later reshape phase; that note is NOT closed by Phase 3 (it is owned by Phase 4/5/6), so confirm it is faithfully re-carried, not spuriously flipped closed.

## Phase 3-Specific Analyses (appendix)

Under a single `## Phase 3-Specific Analyses` heading placed after Section 3 and before the Recommendation, include:

- **DocsLinks Slug-Parity Table** — a 15-row table: key | pre-conversion value (old method return) | post-conversion value (`entries()` / closure output) | byte-identical? For `fieldTypeAnchor`, show the closure resolved with a sample arg (`get('fieldTypeAnchor', 'map')` → `reference/field-types-catalogue/#map`). This is the objective value-parity record.
- **Completeness-Sweep Result** — the `rg -nP 'DocsLinks::(?!get\b)\w+\(' -g '*.php'` before/after counts (70 → expected 0) and the final command's exit code, plus the `rg -n 'DocsLinks::get\('` confirmation that the getter form landed. Note explicitly whether the 11 `Strings.php` docblocks were reconciled.
- **`.pot` Byte-Diff Result** — per plugin: whether regenerate-and-diff was run (or the static no-gettext-call proof used instead), and the byte-identical outcome.

This is the phase's artefact-verification dimension; it belongs here as a phase-specific appendix rather than as a peer of the three spine sections.

After producing the report, follow the base template's output and reflection conventions.
