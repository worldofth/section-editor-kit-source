# Review Result — sba-3-review (Phase 3: Strings extraction)

- **Verdict**: REQUEST_CHANGES
- **Report**: `.context/praxis/specs/sek-brand-application/reviews/phase-3-review.md`
- **Reviewer**: phase-review (opus), 2026-07-10
- **Scope**: `git diff 046c1d1e..HEAD` (commits 1a09d121 sba-3-1, 12758835 sba-3-2, 958abcf2 sba-3-3); pre-phase-3 byte-identity baseline = f3adc853 (sba-2-review closure)
- **First review** (no prior phase-3 report existed; not a re-review)

## Findings summary

| ID | Sev | One-liner | Fix |
|----|-----|-----------|-----|
| H1 | High | `ConfigFormHandler.php:27,32` — two `wp_die()` user-facing literals not extracted; duplicate existing store entries (`securityCheckFailed()`, `insufficientPermissionsBare()`); free-plugin "all strings resolve through store" requirement unmet + silent Phase-7 drift | `wp_die(esc_html(Strings::securityCheckFailed()));` / `wp_die(esc_html(Strings::insufficientPermissionsBare()));` (pattern already used at AdminPages.php:830/835/962) |
| M1 | Medium | `src/strings/fields.ts:126` `menuLocationsSuffix` adds a leading space vs the original bare JSX text (`" — "` vs `"— "`); real byte deviation from the zero-copy contract (esbuild-verified). Functionally/visually/test inert (CSS `ml-2`, HTML collapse, `getByText` normalises) — downgraded from the prompt's High-by-default | drop the leading space (`` `— ${locations}` ``), or re-baseline as an sba-7-1-routed change |
| L1 | Low | Free-plugin text-domain consolidation drops WP-core `'default'` translation fallback for common admin strings (Add New/Edit/Delete/Category/…) on localised installs; byte-identical in English, spec-sanctioned — record one line for the future `.pot` author / localised-install triage | no code change; documentation note |

No Critical. Two non-findings recorded and dismissed (AdminPages `esc_attr()` default directory-path input values = config defaults; ConfigFileManager internal exception messages = prompt-permitted disposition).

## Validation — full phase-exit gate set, all GREEN

type-check ✓ · lint ✓ · Vitest 130 files/2048 tests ✓ · build:free ✓ · build:premium ✓ · php-test free 462·1401·1-skip ✓ / pro 255·1358 ✓ · CLI 51/51 ✓ · lint:config ✓ · lint:config:field-types ✓ · check:schema ✓ · Playwright spot-check-free 25 pass/2 skip ✓ (`test-results/sba-3-review-spot-check-free`) · spot-check-premium 33 pass ✓ (`test-results/sba-3-review-spot-check-premium`). Docker preflight green (both sites HTTP 200); builds run before Playwright (fresh bundles). The Playwright byte-identity tripwire is green — H1/M1 live on unexercised or whitespace-insensitive surfaces, so no gate is red.

## Byte-identity spot-audit: 11/12 IDENTICAL

All named traps byte-identical (installProCta OLD-name preserved, ComponentCard/ScopeHandleSelect/MassMigration/CLI-Blade/PHP em dashes, Content-Types family, toasts, validation defaults, interpolated template, full CLI USAGE block) except MenuField (M1). Parity invariants all hold (no barrels; no `__($`/`self::` inside `__()`; no escaping baked into stores; domainless i18n eliminated; no scope-creep walker introduced). Coverage reconciliation: inventory fully reconciled, one gap (H1).

## Section 2 / Section 3 (non-blocking, forward harvest)

- **Lesson**: bump `cross-category-schema-parity-via-predecessor-read` weight 3 → 4 (two clean load-bearing applications this phase: sba-3-2, sba-3-3). `refactors-replace` stays w4 but H1 is a `refactors-replace`-shape miss (old inline copy survived) — consider a one-line "extraction-form: sweep bare-literal forms too" addition to its detail file.
- **Template**: codify the thrice-repeated hand-rolled "extraction form" of `generator/refactor.md` (all three manifests carry the same customisation) into a `generator/strings-extraction.md` variant that (a) names the esbuild `loader:'jsx'` whitespace-verification technique [would have prevented M1] and (b) sweeps bare `wp_die`/`echo`/JSX-text literals inside in-scope files [would have prevented H1].
- **Config**: add a `cli-test` key to `commands.json` (flagged by sba-3-3 task-creation; sba-7-1 will edit CLI strings and needs the canonical gate).

## Recommended next action

Dispatch review-fix for H1 + M1 (both mechanical, patterns already exist in-repo) and record the L1 note; then re-review or mark Phase 3 passed. Phase 4 (token pipeline) and Phase 7 (voice pass) both build on this store baseline, so closing the two byte-identity/coverage breaches keeps that baseline honest.
