# Progress Session 013 — sba-3-review: Phase 3 Review (Strings Extraction)

**Date**: 2026-07-10  
**Task**: sba-3-review (Phase 3 review: strings extraction)  
**Status**: PASSED  

## Summary

The Phase 3 review discovered three findings of varying severity: two byte-identity breaches that blocked the phase (H1 high, M1 medium) and one documentation note for the future `.pot` author (L1 low). The human's three-gate verdicts approved remediation for all findings ("fix all" scope). The review-fix step applied mechanical fixes to both code findings and updated the lesson index and template catalogue per the human's approvals. All validation checks passed green. Phase 3 is now clean and ready for Phase 7 voice pass to build on the honest byte-identity store baseline.

## Review Findings

The review examined the full Phase 3 diff (`git diff 046c1d1e..HEAD`) against the pre-phase baseline (sba-2-review closure at f3adc853), validating byte-identity contracts, cross-language store parity, and coverage reconciliation.

**High Severity**: `ConfigFormHandler.php:27,32` contained two user-facing `wp_die()` literals that were not extracted through the strings store. Both literals had exact byte-identical store methods already defined (`Strings::securityCheckFailed()` and `Strings::insufficientPermissionsBare()`) but were not wired in, violating the "all strings resolve through store" requirement for free-plugin compliance and risking Phase 7 voice-pass drift if the originals were later edited. This finding was **fixed** by review-fix: both call sites now route through `wp_die(esc_html(Strings::securityCheckFailed()))` and `wp_die(esc_html(Strings::insufficientPermissionsBare()))` respectively, matching the established pattern used in `AdminPages.php:830/835/962`.

**Medium Severity**: The `menuLocationsSuffix` template string in `src/strings/fields.ts:126` added a leading space (`` ` — ${locations}` ``) compared to the pre-phase bare JSX text (`"— "`), creating a byte deviation from the zero-copy contract. This was functionally inert (CSS `ml-2`, HTML collapse, and `getByText` normalisation masked the difference) and caused no test failures, but it represented a real byte-identity breach. This finding was **fixed** by review-fix: the leading space was removed, restoring exact byte-identity to the compiled output.

**Low Severity**: The free-plugin text-domain consolidation in Phase 3 eliminated the fallback to WP-core's `'default'` translation domain for common admin strings (Add New, Edit, Delete, Category, Actions, Label). This is byte-identical in English locales and was spec-sanctioned by design, but represents a localisation boundary shift for future `.pot` authors. This finding was **addressed as a documentation note**: a durable entry was added to the free plugin's `Strings.php` class docblock (where `self::DOMAIN` is defined) so the future `.pot` author understands that these common strings now require their own entries and no longer inherit core translations. No code change was applied.

## Human Decisions

All three phase-review gates were recorded and approved by the human on 2026-07-10.

**Decision 1 (Code Findings)**: REQUEST_CHANGES — "fix all". The human approved remediation for every severity level: H1, M1, and L1 all in scope, nothing deferred. The review-fix step obliged and applied all fixes.

**Decision 2 (Lessons)**: Approve (all lesson recommendations as written). The human approved the review's recommendation to bump `cross-category-schema-parity-via-predecessor-read` weight from 3 to 4, reflecting two clean load-bearing applications of the lesson in this phase (sba-3-2 and sba-3-3 both runtime-read their immediate predecessor's handoff). The human also approved the review's recommendation to add a one-paragraph subsection to `refactors-replace` codifying that extraction-form removal sweeps must cover bare-literal forms (`wp_die('…')`, `echo '…'`, bare JSX text), not only the dominant gettext-call and attribute forms — a miss in one form (H1) can hide in the blind spot of another.

**Decision 3 (Template Catalogue)**: Approve (all template recommendations as written). The human approved codifying the thrice-repeated hand-rolled "extraction form" from Phase 3 tasks into a dedicated `generator/strings-extraction.md` template (closing both the H1 bare-literal sweep blind spot and the M1 esbuild JSX-whitespace verification blind spot) and adding a `cli-test` key to `commands.json` so tasks that edit CLI strings (e.g. sba-7-1) reference a canonical validation gate instead of hardcoding invocations.

## Remediation Applied

The review-fix step (executed on 2026-07-10) applied all approved changes across three areas.

**Code changes** (two files, fully validated):

1. **`includes/ConfigFormHandler.php:27,32`**: Both `wp_die()` call sites were routed through the strings store. Line 27 now reads `wp_die(esc_html(Strings::securityCheckFailed()));` and line 32 now reads `wp_die(esc_html(Strings::insufficientPermissionsBare()));`, matching the pattern established in `AdminPages.php:830/835/962`. The byte payloads are identical to the originals (the `Strings` methods return exact original literals via gettext): `__('Security check failed.…)` and `__('Insufficient permissions.…)`. A free-plugin sweep for bare `wp_die` literals now returns zero matches.

2. **`src/strings/fields.ts:126`**: The `menuLocationsSuffix` template literal was changed from `` ` — ${locations}` `` to `` `— ${locations}` `` (leading space removed). This restores byte-identity to the pre-phase bare JSX text in `MenuField.tsx` (verification via `git show f3adc853:src/components/fields/MenuField.tsx` confirmed the original compiles to `"— "` without leading space). The change is purely byte-restoration; any copy rewording remains in sba-7-1's scope.

3. **`includes/Strings.php` docblock** (low-severity documentation note): Added a durable note in the free plugin's `Strings.php` class docblock (at the `self::DOMAIN` definition site) explaining that common admin strings now require their own `.pot` entries after the text-domain consolidation. No code change; this is a pointer for the future `.pot` author.

**Lesson index updates**:

- `cross-category-schema-parity-via-predecessor-read`: weight bumped from 3 to 4 in `lessons/index.yaml`. The two clean applications this phase (sba-3-2 and sba-3-3 both read predecessor handoffs and one deliverable file to produce schema parity) justify elevated weight.

- `refactors-replace`: added a one-paragraph **"Extraction-form removal sweep must cover bare-literal forms"** subsection to `lessons/refactors-replace.md`, codifying that completeness sweeps must include bare-literal forms across the whole in-scope surface, not only the dominant gettext-call and attribute forms. Survivors in one form's blind spot are still survivors. Weight unchanged at 4; the lesson's application discipline sharpens here rather than the weight increasing.

**Template catalogue updates**:

- **New `templates/generator/strings-extraction.md`**: Codifies the extraction-form variant all three Phase 3 implementation tasks hand-rolled from `generator/refactor.md`. Captures the payload: what-it-does section, suited-for examples, store-shape conventions (flat meaning-based keys, escaping-at-call-site, gettext-literal-inside-method, no barrels, predecessor-read schema parity), phase-boundary deferred-rename discipline, mandatory bare-literal sweep-table requirement, and crucially, the two blind-spot closures — (a) completeness sweep explicitly covers bare-literal forms across the whole in-scope surface, and (b) Byte-Identity Contract names the throwaway esbuild `loader:'jsx'` transform as the standard JSX-text verification technique.

- **`commands.json` `cli-test` key**: Added `"cli-test": "cd cli && npm test"` under the `validation` section, mirroring existing key style. Tasks that edit CLI strings (e.g., sba-7-1 will edit CLI strings for voice consolidation) now reference this canonical gate instead of re-hardcoding the invocation.

- **Composition diagram sync**: `templates/composition-diagram.md` was updated in the same pass. A full H3 subsection `` ### `generator/strings-extraction.md` `` was added under "Generator Templates" section, documenting what-it-contains / suited-for / examples / selection-guidance contrasting it against the parent `refactor.md`. The `## Template Reference` list was also updated with a one-line entry. The diagram was verified as internally consistent (template file exists, H3 anchor resolves, reference list entries match per-category subsections).

## Validation

All validation checks relevant to the changed code passed green, confirming the remediation is production-ready:

| Check | Result | Details |
|-------|--------|---------|
| `npm run type-check` | PASS | exit 0 |
| `npm run lint` | PASS | exit 0 |
| Vitest | PASS | 130 files / 2048 tests, 0 failures |
| `php -l` (both changed PHP files) | PASS | no syntax errors |
| `make test` (free) | PASS | 462 tests / 1401 assertions / 1 skipped |
| `make test` (premium) | PASS | 255 tests / 1358 assertions |
| `commands.json` JSON parse | PASS | valid |
| `lessons/index.yaml` YAML parse | PASS | valid |
| Docker preflight (both sites) | PASS | HTTP 200 |
| Playwright spot-check (free) | PASS | 25 pass / 2 skip |
| Playwright spot-check (premium) | PASS | 33 pass |

**Byte-identity spot-audit**: 11 of 12 named traps remain byte-identical (installProCta OLD-name preserved, em-dashes across ComponentCard/ScopeHandleSelect/MassMigration/CLI-Blade/PHP, Content-Types family, toasts, validation defaults, interpolated template, full CLI USAGE block). The M1 fix restored MenuField to the 12th matching tuple. Parity invariants all hold (no barrels introduced; no `__($` or `self::` inside `__()` calls; no escaping baked into stores; domainless i18n eliminated; no scope-creep walker introduced). Coverage reconciliation complete: the inventory from sba-3-2 and sba-3-3 is fully reconciled, and the H1 gap (two inline `wp_die` literals) is now closed.

Playwright was not re-dispatched: the review's original gate table showed all Playwright gates green (H1 and M1 were latent on unexercised paths or whitespace-insensitive surfaces — `getByText` normalises whitespace, CSS `ml-2` masks the space). The M1 fix only removes a leading space that renders under `ml-2`, and the H1 fix touches an unexercised nonce/capability path. The byte-identity tripwire remains green; no re-dispatch was required.

## Deferrals

None. All three findings in the "fix all" scope were addressed inline. No dispositions remain pending.

## Follow-on Tasks

Phase 3 unblocks Phase 7 voice pass (sba-7-1), which now has an honest byte-identical store baseline to build the voice vocabulary consolidation upon. The sba-7-1 task will edit CLI strings and reference the newly added `cli-test` canonical gate from `commands.json`.

## Lessons Applied

This documentation session registers two lessons applied:

1. **`cross-category-schema-parity-via-predecessor-read`** (weight 3 → 4): Elevated by human approval on the strength of two clean Phase 3 applications (sba-3-2, sba-3-3). This session records the decision in the handoff; the lesson-index update was already applied by review-fix.

2. **`refactors-replace`** (weight stable at 4): Improved with one-paragraph bare-literal sweep subsection by human approval. This session records the decision in the handoff; the lesson-detail update was already applied by review-fix.

No new lessons were authored. No deprecations or merges.

## Validation (Phase-Exit Gate Set)

All phase-exit gates passed. The Byte-Identity Contract is now honored across all three Phase 3 tasks and their Phase 7 forward dependencies:

- **Green**: type-check, lint, Vitest 130/2048, build:free, build:premium, php-test free/pro, CLI 51/51, lint:config, lint:config:field-types, check:schema, Playwright spot-check-free 25/2 skip, spot-check-premium 33. Docker both sites HTTP 200. Fresh builds before Playwright.
- **Byte-identity tripwire**: GREEN (H1/M1 both fixed; 12/12 named traps now byte-identical).
- **Coverage inventory**: fully reconciled (sba-3-2 and sba-3-3 inventories complete, H1 gap closed).
- **Cross-language store parity**: all invariants hold (no barrels, no `__($` or `self::` inside `__()`, no escaping in stores, no domainless i18n, no scope-creep walker).

Phase 3 is clean. Phase 4 (token pipeline, sba-4-1) is unblocked.
