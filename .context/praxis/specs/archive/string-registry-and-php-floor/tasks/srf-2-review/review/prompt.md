# Review: srf-2-review — Phase 2 (i18n safety-net + getter scaffolding)

You are the code-review step for Phase 2 of the `string-registry-and-php-floor` spec. Produce a structured review report as your handoff artifact.

## Adopt the base methodology

This prompt adapts `.context/praxis/templates/review/phase-review.md`. Read that template first and follow it in full — its Context Loading Procedure, Analysis Dimensions, severity scheme (`C1`/`H1`/`M1`/`L1`), open-coordination-note sweep, and especially its **Output Format**. The report's three-section spine is non-negotiable and you must reproduce it verbatim:

- The four pre-spine headers: `## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`.
- `## Section 1: Code Findings` (with `### Critical/High/Medium/Low` and `### Process Observations`).
- `## Section 2: Lesson Recommendations` (with `### Prescribed vs Applied Analysis` and `### Suggested Actions`).
- `## Section 3: Template Catalogue Recommendations` (with `### Task Design Assessment`, `### Manifest Summary`, `### Pattern Observations`, `### Specific Recommendations`).
- The Phase 2-specific appendix (below) under a single `## Phase 2-Specific Analyses` heading, placed AFTER Section 3 and BEFORE the Recommendation.
- The final `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Section 2 and Section 3 keep their headings even when the finding is "none". Do not collapse the spine into a flat findings list.

## Template variables (resolved)

- `{{spec_name}}` = `string-registry-and-php-floor`
- `{{phase_number}}` = `2`
- `{{phase_title}}` = `i18n safety-net + getter scaffolding`
- `{{spec_path}}` = `.context/praxis/specs/string-registry-and-php-floor`

The phase contains three implementation tasks: `srf-2-1` (ArrayRegistry trait + test), `srf-2-2` (make-pot tooling + `.pot` baseline), `srf-2-3` (naming-convention doc). Save the report to `{{spec_path}}/reviews/phase-2-review.md`.

## Phase 2-specific focus areas

Layer these onto the base methodology's Analysis Dimensions. They are Section 1 findings if they surface a defect; otherwise confirm them under `## What's Good` / `## Changes Overview`.

- **ArrayRegistry `get()` correctness (srf-2-1).** The getter is the contract all three later reshapes consume, so verify it precisely: `static::entries()` (late static binding, not `self::`); `array_key_exists` (not `isset`) for presence; the loud-on-missing two-branch (throws `\OutOfBoundsException` under `WP_DEBUG`, else `error_log` + returns `$key` as a visible sentinel — a silent-empty return is a High finding); closure resolution with `...$args` spread; constant return verbatim; `: string` return type. **No memoization** — a static cache freezing translated bytes is a locale-switch-staleness correctness bug and a High finding.
- **Trait / test style-parity split (srf-2-1).** The trait follows sek-core convention (`declare(strict_types=1)`, Allman braces, `namespace SEK\Core\Support`, `entries()` declared abstract and not implemented); the test follows free-plugin convention (no `declare(strict_types=1)`, `namespace SEK\Tests\Support`, `extends \WP_UnitTestCase`, `assertSame` expected-first). A carbon-copy of one convention onto both files is a finding. Confirm the unknown-key-`WP_DEBUG`-false sentinel branch is either exercised or honestly documented as covered-by-inspection (not faked).
- **`.pot` baseline integrity (srf-2-2).** Both `.pot` files exist with correct per-plugin domain headers, expected msgid populations (free ≈108, pro ≈28), and the free `_n()` plurals extracted as `msgid`/`msgid_plural` pairs (`rg -c '^msgid_plural '` ≥ 2 in the free `.pot`). The baseline was generated from **current** pre-reshape code (no `Strings.php`/`DocsLinks.php` edits in the diff). Verify the `schema-generation-invariant` lesson held: the `.pot` was produced by running make-pot, not hand-edited, and is idempotent (regeneration byte-identical, modulo a deterministically-handled timestamp header). A hand-edited or non-idempotent `.pot` is a High finding (it breaks the reshape-phase diff guard and srf-6-1's future freshness check).
- **make-pot tooling correctness (srf-2-2).** Composer `scripts.make-pot` present in both plugins with correct `--domain`; the Makefile target mirrors the `test` target's in-container-exec pattern and parameterises via `$(SITE)`/`$(COMPOSE_DIR)` rather than hardcoding container names/paths/credentials.
- **Audit finding disposition (srf-2-2).** The one-time make-pot audit (no `--skip-audit`) that resolves assumption A6 was run and its output captured. If warnings surfaced, confirm they were recorded honestly as a deviation and/or carried forward as a `COORDINATION-NOTE (open):` to the owning reshape phase — not silently suppressed. Clean audit is equally valid; confirm A6's disposition matches reality.
- **Naming-convention doc completeness (srf-2-3).** The doc mirrors `commented-template-convention.md`'s format, carries all six required rules (role-not-wording, per-domain namespace, flat camelCase, constant-vs-closure storage, forbidden bare-literal-in-a-loop reminder, rename-ledger requirement), and every worked example draws a REAL method name + literal from the current `Strings.php`. An invented example is a High finding (it undermines the convention's authority for Phases 4–5). The doc must be self-contained (a Phase-4 author can name a key from it alone) and carry no build/process archaeology.
- **Scope containment (all three).** No task touched `Strings.php`/`DocsLinks.php` or any registry call site — Phase 2 is scaffolding, the conversions are Phases 3–5. Any registry-source edit is a finding.

## Assumption Validation Log check

Per the base methodology, check spec.md's Assumption Validation Log. This phase bears materially on:
- **A6** ("Real-codebase make-pot run is clean") — srf-2-2's audit run is the validation instrument. Confirm the doc-step recorded A6's disposition (Confirmed on clean audit; Refined/partial if warnings surfaced) and that any `spec.md` row edit actually landed (`git diff -- {{spec_path}}/spec.md`). A row that srf-2-2's evidence now supports but that still reads `Pending`/`Assumed` is a Medium finding.
- **A1** ("Array+closure make-pot-safe incl. `_n()` plurals") — reinforced by the real-codebase plural-pair extraction in the baseline; note if the evidence strengthens it.
- **A4** ("Per-domain grouping resolves all role-name collisions") — srf-2-3 authors the *governing convention* but does not yet *validate* A4 (no renames exist). A4 correctly stays `Pending`; flag only if the doc-step overclaimed it to `Confirmed`.

## Validation

Run the validation the phase's code tasks gate on — `php-test` (`make test`, per `.context/praxis/config/commands.json`) — with the Docker preflight, and record the result in `## Validation Results`. Confirm the new `ArrayRegistryTest` was **discovered and ran** in the free suite — verify via a named `--testdox`/`--list-tests` invocation for the class (e.g. `docker compose exec -T php-cli bash -c 'cd /var/www/html/web/app/plugins/section-editor-kit && vendor/bin/phpunit --testdox --filter ArrayRegistryTest'`), NOT by inferring from dot-progress or the aggregate `OK (N tests)` count, which can stay green off the other pre-existing tests even if `tests/Support/` failed to autoload. Mark the TypeScript checks and browser not-applicable. If the stack is up, independently spot-verify the `.pot` msgid counts and plural pairs. Run an open-coordination-note sweep (`rg 'COORDINATION-NOTE \(open\)'` across the spec's progress sessions) and disposition any that appear — srf-2-2 may have opened one for an audit warning whose source fix belongs to a reshape phase.

## Phase 2-Specific Analyses (appendix)

Under a single `## Phase 2-Specific Analyses` heading placed after Section 3 and before the Recommendation, include a **`.pot` Baseline Verification** sub-analysis: a small table or checklist recording, per plugin, the msgid count observed, the `msgid_plural` count, whether idempotence was confirmed (and how the timestamp header was handled), and the domain header. This is the phase's one artefact-verification dimension that does not fit cleanly as a code finding; it belongs here as a phase-specific appendix rather than as a peer of the three spine sections.

After producing the report, follow the base template's output and reflection conventions.
