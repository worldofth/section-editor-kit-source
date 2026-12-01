# Generator Result — srf-3-1

## What was implemented

Converted `SEK\DocsLinks` from a one-`public static function`-per-value registry into a single keyed array retrieved through the shared `ArrayRegistry` strict getter (`packages/sek-core/src/Support/ArrayRegistry.php`, shipped by srf-2-1), then rewrote every consumer — production call sites in both plugins, the four affected test files, and 11 docblock references inside `Strings.php` — to the getter form. This is the pattern-setter reshape the spec calls out: the array + `entries()` + trait + getter-call-site shape lands here exactly as Phases 4–5 will apply it at scale to `Strings.php`.

`DocsLinks.php` now `use`s `SEK\Core\Support\ArrayRegistry` and implements `protected static function entries(): array` returning all 15 keys built fresh on every call (no memoization, per the trait's contract). The keys are unchanged from the old method names — no rename ledger, no key-naming judgement, per the task's explicit scope note (the string-key naming-convention doc from srf-2-3 does not govern `DocsLinks`). Fourteen entries are constant slug strings; `fieldTypeAnchor` is the one computed entry, now a `\Closure` (`fn (string $type): string => 'reference/field-types-catalogue/#' . $type`) rather than a method body. All 15 `public static function` registry methods were removed — no shim, no dual path. The class docblock was rewritten to describe the array + strict-getter shape (dropping the stale "Mirrors the Strings.php static-method convention" sentence), while preserving the two load-bearing provenance notes: slugs are path strings only (callers build the URL via `sek_docs_url()`), and the "verify against the live Starlight sidebar before trusting a slug" guidance — the latter now lives partly in the class docblock and partly as the original detailed comment on the `fieldTypeAnchor` closure entry (the schema-stable-anchor explanation, verbatim from the old method's docblock, survives as an inline `/** ... */` comment directly above that array entry).

Every `DocsLinks::method()` call site became `DocsLinks::get('method')`; `DocsLinks::fieldTypeAnchor('map')` became `DocsLinks::get('fieldTypeAnchor', 'map')`. The pro plugin's fully-qualified form was preserved: `\SEK\DocsLinks::get('massMigration')`, not a bare `DocsLinks::get(...)`. The 11 `Strings.php` docblock comments (`/** Link label for DocsLinks::sekYml(). */` etc.) were rewritten to `/** Link label for DocsLinks::get('sekYml'). */` — these are non-executable comments but they matched the completeness-sweep regex (containing the literal token `DocsLinks::sekYml(`), so leaving them would have stalled the sweep at 11 instead of 0.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/DocsLinks.php` — Full rewrite: array + `ArrayRegistry` trait + `entries()`, all 15 old methods removed, class docblock updated.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — 12 call sites (11 in `renderHelpResourcesPage()`'s Help & Resources hub block, 1 in `renderEmptyState()`) rewritten to `DocsLinks::get(...)`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/DocsHelpTabs.php` — 9 call sites (4 in the `addXTab()` methods including the `fieldTypeAnchor('map')` one-arg call, 5 in `editorTips()`) rewritten to `DocsLinks::get(...)`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/Settings.php` — 1 call site (`renderSectionDescription()`, `fieldTypeAnchor('map')`) rewritten.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/Strings.php` — 11 docblock references (`/** Link label for DocsLinks::sekYml(). */` → `.../get('sekYml'). */`, etc.) rewritten via a scripted regex pass; no executable code touched.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/DocsHelpTabs.php` — 4 call sites, all fully-qualified `\SEK\DocsLinks::get(...)`, rewritten.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/DocsLinksTest.php` — 15 registry-value assertions rewritten to `DocsLinks::get('method')` / `DocsLinks::get('fieldTypeAnchor', 'map')`; expected literal slugs unchanged. The 3 `sek_docs_url()` tests and the `SEK_VERSION` test were left untouched (they don't reference `DocsLinks::`).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/DocsHelpTabsTest.php` — 7 call sites rewritten.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php` — 6 call sites rewritten (2 in a shared `$expectedUrl` var, 4 in group link-out assertions).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/SettingsTest.php` — 1 call site rewritten.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/DocsHelpTabsTest.php` — 4 call sites rewritten.

No other files were touched. `Strings.php`'s actual string methods, the `Strings` class shape, the `ArrayRegistry` trait, and the `.pot` files were left untouched per the task's boundaries.

## Sweep Table

The task prescribes `enumerate-then-reconcile-for-completeness-contracts`, so the sweep is embedded here in full rather than summarized:

| Candidate site (file) | Old-form matches before | Getter-form matches after | Decision |
|---|---|---|---|
| `includes/DocsLinks.php` | — (definition site, not a call site) | 2 (new docblock prose mentioning `DocsLinks::get(...)` as usage examples) | expected — prose, not leftover old-form |
| `includes/AdminPages.php` | 12 | 12 | fix — all rewritten |
| `includes/DocsHelpTabs.php` (free) | 9 | 9 | fix — all rewritten |
| `includes/Settings.php` | 1 | 1 | fix — rewritten |
| `includes/Strings.php` (docblocks) | 11 | 11 | fix — all 11 docblocks rewritten |
| `includes/DocsHelpTabs.php` (pro) | 4 | 4 | fix — all rewritten, FQN form preserved |
| `tests/DocsLinksTest.php` | 15 | 15 | fix — all rewritten |
| `tests/DocsHelpTabsTest.php` (free) | 7 | 7 | fix — all rewritten |
| `tests/AdminPagesTest.php` | 6 | 6 | fix — all rewritten |
| `tests/SettingsTest.php` | 1 | 1 | fix — rewritten |
| `tests/DocsHelpTabsTest.php` (pro) | 4 | 4 | fix — all rewritten |
| **Total (old-form baseline)** | **70** | — | matches prompt's stated pre-change count exactly |

### Before/after sweep commands and results

Before any edit (recorded at task start):

```
$ rg -nP 'DocsLinks::(?!get\b)\w+\(' -g '*.php' | wc -l
70
```

After all edits:

```
$ cd /data/projects/wp-component-editor/ && rg -nP 'DocsLinks::(?!get\b)\w+\(' -g '*.php'; echo "exit=$?"
exit=1
```

Zero matches, exit code 1 (ripgrep's no-match exit code) — the completeness contract is satisfied.

Confirmation that the getter form landed (spot per the task's pairing instruction):

```
$ rg -n "DocsLinks::get\(" -g '*.php' -c
tests/SettingsTest.php:1
tests/DocsHelpTabsTest.php (free):7
tests/AdminPagesTest.php:6
tests/DocsLinksTest.php:15
includes/Settings.php:1
includes/Strings.php:11
includes/DocsHelpTabs.php (free):9
includes/AdminPages.php:12
includes/DocsLinks.php:2
includes/DocsHelpTabs.php (pro):4
tests/DocsHelpTabsTest.php (pro):4
```

Total: 72 = 70 (the converted old-form sites) + 2 (new prose mentions of `DocsLinks::get(...)` inside `DocsLinks.php`'s own class docblock, illustrating the new call shape — not call sites, not leftovers).

## Deviations

None. The implementation followed the task's prescribed shape exactly: array + trait, 15 keys unchanged, `fieldTypeAnchor` as the sole closure entry, all 15 old methods removed, all named call sites (including the 11 `Strings.php` docblocks) rewritten, `.pot` files untouched and verified byte-identical.

## Coordination notes

None. This task consumes srf-2-1's `ArrayRegistry` trait as a read-only dependency (no changes to it) and srf-2-2's `.pot` baselines as a verification target (also unchanged, confirmed byte-identical below). No sibling-task files were touched, and no cross-task prerequisite was surfaced. Phases 4–5 (the `Strings.php` reshape) will read this task's `DocsLinks.php` as the pattern reference, but that is a forward dependency, not one this task needs to coordinate.

## Verification performed

- **Syntax**: `php -l` (via `docker exec sek_free_php_cli` / `sek_premium_php_cli`) on all 11 changed files — all reported "No syntax errors detected."
- **Completeness sweep**: see Sweep Table above — 70 → 0, confirmed by direct `rg` re-run, not by memory of the pre-change count.
- **`.pot` byte-identity**: Docker stack was up (`sek_free_*` / `sek_premium_*` containers running). Ran the prescribed verification exactly as specified — no `git stash`, regenerated from the converted working tree:
  ```
  $ cd /data/projects/wp-component-editor/ && make make-pot >/tmp/srf-3-1-makepot.log 2>&1; echo "exit=$?"
  exit=0
  $ cd /data/projects/wp-component-editor/ && git diff --stat -- '**/languages/*.pot'
  (empty output)
  ```
  A clean, empty diff on both `.pot` files — `section-editor-kit/languages/section-editor-kit.pot` and `section-editor-kit-pro/languages/section-editor-kit-pro.pot` — is the objective pass signal. No slug was wrapped in a gettext call; `DocsLinks` remains non-i18n. Verified, not deferred.
- **Test suites**: ran the four directly-touched test files individually against the free-plugin PHPUnit vendor (`DocsLinksTest.php` 19/19, `DocsHelpTabsTest.php` 18/18, `AdminPagesTest.php` 75/75, `SettingsTest.php` 8/8 — all green), then the pro plugin's `DocsHelpTabsTest.php` (19/19, run from the premium container against the free plugin's `vendor/bin/phpunit`, mirroring the Makefile's `WP_TESTS_LOAD_SEK_PRO=1` invocation). Finally ran the full `make test` gate (both suites unconditionally, per the `premium-suite-default-test` lesson): free-plugin suite 600 tests / 1911 assertions / 1 pre-existing skip (unrelated to this task), premium suite 281 tests / 1382 assertions, both green — `exit=0`.
- **`git status`**: confirmed exactly the 10 files named above as modified, nothing else touched.

## Lessons applied

- **`refactors-replace`** (weight 4): This task is explicitly a refactor ("the old method-per-value shape goes away entirely — you do not preserve both paths"). Applied by deleting all 15 `public static function` methods from `DocsLinks.php` in the same edit that introduced `entries()` — no method survived as a shim, no commented-out method "for reference," no dual `get()`-vs-direct-method-call path left for callers to choose between. Every one of the 70 baseline sites (59 executable call sites across production + test files, plus 11 `Strings.php` docblock comments referencing the old form) was converted in the same pass, so there was never an intermediate commit-worthy state where both forms coexisted.
- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3): Applied by running the prescribed inventory-independent sweep (`rg -nP 'DocsLinks::(?!get\b)\w+\(' -g '*.php'`) before touching any file (confirmed 70, matching the prompt's stated baseline) and again after all edits (confirmed 0, exit 1). Crucially, the 11 `Strings.php` docblock comments — a non-obvious inclusion the task called out explicitly as "the one non-obvious way the completeness contract fails" — were reconciled into the actual greppable artefact (the docblock text itself, rewritten via a scripted regex pass over the file) rather than just narrated as "also handled" in prose. The Sweep Table above makes every one of the 11 files in the inventory auditable by structure: before-count, after-count, and disposition, not a sampled "looks complete" read.

## Process reflection

See `handoffs/process-reflection-generator.md`.
