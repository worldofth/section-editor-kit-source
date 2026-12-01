# Review: srf-4-review — Phase 4 (free Strings reshape)

You are the code-review step for Phase 4 of the `string-registry-and-php-floor` spec. Produce a structured review report as your handoff artifact.

## Adopt the base methodology

This prompt adapts `.context/praxis/templates/review/phase-review.md`. Read that template first and follow it in full — its Context Loading Procedure, Analysis Dimensions, severity scheme (`C1`/`H1`/`M1`/`L1`), open-coordination-note sweep, and especially its **Output Format**. The report's three-section spine is non-negotiable and you must reproduce it verbatim:

- The four pre-spine headers: `## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`.
- `## Section 1: Code Findings` (with `### Critical/High/Medium/Low` and `### Process Observations`).
- `## Section 2: Lesson Recommendations` (with `### Prescribed vs Applied Analysis` and `### Suggested Actions`).
- `## Section 3: Template Catalogue Recommendations` (with `### Task Design Assessment`, `### Manifest Summary`, `### Pattern Observations`, `### Specific Recommendations`).
- The Phase 4-specific appendix (below) under a single `## Phase 4-Specific Analyses` heading, placed AFTER Section 3 and BEFORE the Recommendation.
- The final `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Section 2 and Section 3 keep their headings even when the finding is "none". Do not collapse the spine into a flat findings list.

## Template variables (resolved)

- `{{spec_name}}` = `string-registry-and-php-floor`
- `{{phase_number}}` = `4`
- `{{phase_title}}` = `Strings reshape — free`
- `{{spec_path}}` = `.context/praxis/specs/string-registry-and-php-floor`

The phase contains three implementation tasks executed as green-throughout vertical slices: `srf-4-1` (scaffold + AdminPages chrome clusters, 49 methods), `srf-4-2` (config/error-prefix + ConfigFormHandler/AssetLoader/MetaBox, 11 methods), `srf-4-3` (Settings + demo-content `_n` plurals + DocsHelpTabs + hub, 48 methods). Save the report to `{{spec_path}}/reviews/phase-4-review.md`.

## Why this phase carries extra review weight

Phase 4 is the spec's largest reshape — 108 methods, ~140 call sites concentrated in `AdminPages.php` (88) — and an explicit review trigger. It is also the first phase to exercise role-based renaming at scale (`DocsLinks` in Phase 3 kept its keys). Two things you certify here that no prior phase could: that the per-domain grouping resolved every role-name collision (spec assumption **A4**), and that a three-slice sequential edit of one file left it clean (no half-migrated group, no memoization crept in, the free `.pot`'s msgid set held invariant throughout as its locations legitimately re-located, and the pro `.pot` stayed byte-identical). Review it as the pattern the pro reshape (Phase 5) will mirror.

## Phase 4-specific focus areas

Layer these onto the base methodology's Analysis Dimensions. They are Section 1 findings if they surface a defect; otherwise confirm them under `## What's Good` / `## Changes Overview`.

- **Vertical-slice discipline held.** Each of srf-4-1/4-2/4-3 migrated its groups completely: moved the literals into array entries, removed the old methods, AND rewrote all call sites — including cross-file callers (e.g. `anErrorOccurred` migrated by srf-4-1 but also called from `ConfigFormHandler.php`; the shared error-prefix methods called from both `ConfigLoader.php` and `ConfigFileManager.php`). A surviving old-form call site is a High finding (it fatals now the method is gone). Confirm via the aggregate sweep below.
- **`refactors-replace` — no static registry method remains.** After srf-4-3, the free `Strings` class body is `use ArrayRegistry;` + the merged per-group array methods + `entries()` and nothing else. A single surviving `public static function`-per-string is a High finding. Read the final `Strings.php`.
- **Aggregate completeness sweep = zero (`enumerate-then-reconcile` + `sweep-table-in-handoff`).** Run it yourself; do not trust the handoffs' counts alone: `rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'` must return **zero matches (exit 1)** across free + pro, production + tests. Any survivor is an un-migrated old-form call. Pair with `rg -n 'Strings::get\(' -g '*.php'` to confirm the getter form landed across all three slices.
- **Rename ledger complete, globally-unique, and convention-compliant (A4 certification).** Read `conventions/rename-ledger-free.md` and `conventions/string-key-naming-convention.md`. Confirm the ledger has 108 rows (49 + 11 + 48), each old method dispositioned to exactly one role key, no orphan. Then audit every key against the convention: role not wording (rule 1 — would the name survive the literal being reworded?), flat camelCase (rule 3), not defensively group-prefixed (rule 2). A wording-echo key (e.g. `saveConfigButton` retained instead of `saveButton`) is a Medium finding. Critically, keys must be **globally unique across the whole merged `entries()` map, not merely unique within their group** — `Strings::get('key')` is a flat lookup with no group qualifier, and `array_merge` silently keeps the last of any colliding keys, so a **cross-group** duplicate makes one literal unreachable: a **High** finding. Check with `rg -oP "^\s*'\K[a-zA-Z0-9_]+(?='\s*=>)" site/web/app/plugins/section-editor-kit/includes/Strings.php | sort | uniq -d` (must return nothing) and confirm the distinct-key count equals the 108 ledger rows. Note in Section 2 that the naming-convention doc's rule 2 ("unique within a group") is mechanically insufficient under the flat getter and should be amended to require global uniqueness — a lesson/convention-hygiene recommendation. This ledger + global-uniqueness audit is the A4 certification artefact (see appendix).
- **Closures preserve their gettext calls inline.** The `sprintf(__())` family (the `directoryPath*`, `fieldType*`, error-prefix, `invalidJsonData`, `demoContentActionFailed`) and the 2 `_n()` plural closures (`demoContentImported`, `demoContentRemoved`) must keep the gettext call and its literal(s) — and, for the plurals, the `/* translators: %d … */` comment — inline in the closure body. A variable literal, a wrapped-later literal, or a dropped translators comment is a High finding (breaks extraction; the `.pot` diff should also catch it). Constants must be plain `__('literal', self::DOMAIN)` values, not needless closures.
- **No memoization anywhere.** `rg -n 'static \$' site/web/app/plugins/section-editor-kit/includes/Strings.php` returns nothing. A memoized `entries()` or group method is a High finding — it freezes translated bytes (locale-switch staleness) and poisons the pattern Phase 5 copies.
- **`.pot` msgid-set integrity across the whole reshape (NOT byte-identity).** The reshape moved every literal but changed none, so the extracted msgid/msgid_plural SET is invariant — but it RELOCATES every literal, and the make-pot invocation uses no `--no-location`, so the free `section-editor-kit.pot`'s `#:` lines and entry order legitimately change and the reshape tasks commit the relocated `.pot`. Do NOT flag `#:`/ordering churn on the free `.pot`. What you certify is that the free msgid set is unchanged (with the 2 `_n()` plural pairs still extracting as `msgid`/`msgid_plural`) and the pro `.pot` is byte-identical (untouched by this phase). A changed free msgid set, or any pro `.pot` diff, is a High finding. Verify in the appendix.
- **Folded render coverage landed.** srf-4-1 added capability/security message-text coverage to `AdminPagesTest`; srf-4-2 confirmed/added error/notice-family coverage. Confirm these exist and are proportionate (the message family, not every string) — the spec's A5 targeted-coverage requirement.
- **Scope containment.** The diff across the three tasks touches only `Strings.php`, its call sites (AdminPages, ConfigLoader, ConfigFileManager, ConfigFormHandler, AssetLoader, MetaBox, Settings, DemoContentHandler, DocsHelpTabs), the affected tests, and `conventions/rename-ledger-free.md`. Any edit to the pro `Strings` class (Phase 5), `DocsLinks.php`, the `ArrayRegistry` trait, or the `.pot` files is a finding.

## Assumption Validation Log check

Per the base methodology, check spec.md's Assumption Validation Log. This phase is the one that CERTIFIES:
- **A4** ("Per-domain grouping resolves all role-name collisions") — Phase 4 completes the free rename; this review is where A4 can move from `Pending` to `Confirmed` (or `Refined` if a real collision forced an off-convention exception). The evidence is the complete 108-row ledger with **no cross-group key collision (global uniqueness holds)** and no collision the naming could not resolve. Note the mechanical reality when assessing A4: because `entries()` is a flat `array_merge` and `get()` has no group qualifier, the grouping does NOT actually provide a collision-resolving namespace at lookup — keys must be globally unique, so A4's premise ("per-domain grouping resolves collisions") is better read as "role-naming produced globally-unique keys with no unresolved collision". If that holds, `Confirmed`; if a collision forced an off-convention disambiguation, `Refined` with the exception stated. If the doc steps (srf-4-1/4-2/4-3) recorded partial evidence at `Pending`, confirm they did not overclaim, and note that the documentation step for THIS review task should certify A4 against the complete ledger.
- **A5** ("Targeted render coverage for the message family is proportionate") — the folded capability/security + error/notice coverage is the evidence. Assess whether it can move toward `Confirmed` or stays `Pending` for the Phase 6 coverage build.
- **A1/A6** (make-pot extraction-safe / real-codebase run) — the preserved `.pot` msgid set across the whole reshape (free set unchanged, pro byte-identical) reinforces both; note it without necessarily closing a new row.

Confirm the doc steps did not overclaim any row: if a task narrated a `spec.md` row edit, `git diff -- {{spec_path}}/spec.md` should show it landed; flag a Medium finding for any narrated-but-absent AVL edit.

## Validation

Run the validation the phase's code tasks gate on — `php-test` (`make test`, per `.context/praxis/config/commands.json`) — with the Docker preflight, and record the result in `## Validation Results`. `make test` runs BOTH suites (premium via `WP_TESTS_LOAD_SEK_PRO=1`); confirm the aggregate `OK (N tests, M assertions)` line is green with both suites run — the rewritten + extended `AdminPagesTest`/`ConfigFileManagerTest`/`SettingsTest`/`DocsHelpTabsTest` assertions are the right-string-right-place guard. Mark the TypeScript checks (type-check/lint/build) and browser not-applicable.

If the stack is up, independently regenerate the `.pot` files (`make make-pot`) and verify the free plugin's msgid/msgid_plural SET is unchanged from the committed baseline — location- and order-insensitive, since the reshape legitimately relocates literals — while the pro `.pot` is byte-identical: `diff <(git show HEAD:site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | rg '^msgid' | sort) <(rg '^msgid' site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | sort)` must be empty, and `git diff --stat -- 'site/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot'` must be empty. Note that the free `.pot`'s `#:`/ordering churn is expected (the reshape tasks commit the relocated `.pot`); do not restore it. Confirm the 2 free `_n()` plural pairs survive (`rg -c '^msgid_plural' site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot` returns 2). Run an open-coordination-note sweep (`rg 'COORDINATION-NOTE \(open\)'` across the spec's progress sessions) and disposition any that appear — srf-2-2's make-pot audit-warning note is owned by Phase 4/5/6; Phase 4 does not resolve it, so confirm it is faithfully re-carried (not spuriously flipped closed), and note whether Phase 4/5 should own the fix.

## Phase 4-Specific Analyses (appendix)

Under a single `## Phase 4-Specific Analyses` heading placed after Section 3 and before the Recommendation, include:

- **Rename-Ledger Completeness Table** — confirm `conventions/rename-ledger-free.md` reconciles all 108 free methods: report the row count per slice (srf-4-1: 49, srf-4-2: 11, srf-4-3: 48), that every old method maps to exactly one role key, and that no key is duplicated **anywhere in the merged `entries()` map** (global uniqueness — `uniq -d` over all keys returns nothing; distinct-key count == 108). Spot-check 6–8 keys against the convention's rule 1 (role not wording) and quote any that fail. This is the A4 certification record.
- **Aggregate Completeness-Sweep Result** — the `rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'` result (expected zero, exit 1) with the final exit code, plus the `rg -n 'Strings::get\('` confirmation that the getter form landed. Note the per-slice progression (non-zero after srf-4-1/4-2, zero after srf-4-3) if the handoffs record it.
- **`.pot` msgid-Set Integrity Result** — per plugin domain: whether regenerate-and-compare was run (or the static literal-preservation proof used instead); for the free domain, the msgid/msgid_plural SET outcome vs the srf-2-2 baseline (location- and order-insensitive — the `#:`/ordering churn is expected and committed, NOT a defect), with explicit confirmation the 2 `_n()` plural pairs still extract as `msgid`/`msgid_plural`; for the pro domain, the byte-identical outcome (untouched by this phase).

This is the phase's artefact-verification dimension; it belongs here as a phase-specific appendix rather than as a peer of the three spine sections.

After producing the report, follow the base template's output and reflection conventions.
