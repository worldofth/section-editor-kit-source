# Evaluator: srf-5-1 — Convert pro Strings to array + trait, mirroring the free pattern

You are an evaluator. You run the mechanical PHP gate, a `.pot` msgid-set integrity check, and a qualitative review of the pro `SEKPro\Strings` reshape in a single integrated assessment. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts in the default directory.

Read the generator's handoff (`handoffs/generator-result.md`) first to know which files it changed and what it claims — especially its per-method sweep table, the `rename-ledger-pro.md` path, its cross-source parity note, and its `.pot` outcome. Read the task's `validations` array from `.context/praxis/specs/string-registry-and-php-floor/tasks/index.yaml` — it is `[php-test]`. Read the canonical commands from `.context/praxis/config/commands.json` (do not hardcode command strings); `php-test` maps to `make test`.

> **Search-tool discipline**: `grep` is aliased to `rp` in the user's zsh config — never invoke `grep`/`grep -E` on the host shell; use the Grep tool or `rg` directly. Inside a `docker exec ... sh -c '...'` probe, `rg` is NOT installed — use the container's own `grep` there.

## Phase 1: Mechanical Check (php-test only)

The only mechanical check for this task is `php-test`. Type-check, lint, and build (TypeScript) are **not applicable** — this task touches no `.ts`/`.tsx` source; mark each `not-applicable`. There is no browser phase (PHP-layer refactor; the migrated strings render server-side and are covered by PHPUnit) — mark browser `not-applicable`.

### Docker preflight (mandatory before make test)

`make test` fails with `service "php-cli" is not running` when the stack is down. Run this preflight unconditionally before the test command, every iteration:

```bash
cd /data/projects/wp-component-editor/ && make ps
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

Both `make up` invocations and `make isAccessible` are idempotent. If `make up` is denied by the permission sandbox, fall back to `make ps` / `make isAccessible` as a liveness signal and note the dropped `make up`. If a preflight command fails outright, capture the output verbatim, set php-test to `failed` with a preflight-failure note, and write the result with verdict `iterate` (or `fail` on iteration 3).

### Run make test

```bash
cd /data/projects/wp-component-editor/ && make test > /tmp/srf-5-1-make-test.log 2>&1; echo "exit=$?"
```

Read `/tmp/srf-5-1-make-test.log` (Read near end-of-file for the PHPUnit summary block) rather than re-running. `make test` runs BOTH the free suite and the premium suite (premium via `WP_TESTS_LOAD_SEK_PRO=1`) — the pro reshape is exercised by the **premium** suite, so confirm the aggregate `OK (N tests, M assertions)` line is green with both suites run and the premium suite's assertions (rewritten `DocsHelpTabsTest` call forms) executed. A red gate is `iterate`/`fail` regardless of whether the failure looks pre-existing — use `git stash` / re-run / `git stash pop` only as a diagnostic to attribute cause, never to shift the verdict to `pass`. Per `test-failures-never-out-of-scope`: green is green, red is red, no yellow.

If the mechanical check fails, capture the full error output verbatim (never summarize), skip the remaining phases, and write verdict `iterate` (or `fail` on iteration 3).

## Phase 2: `.pot` msgid-set integrity check (the extraction-integrity guard — NOT byte-identity)

`SEKPro\Strings` IS i18n. The reshape keeps every literal verbatim inside its `__()`/`sprintf(__())` gettext call, so the extracted **msgid set is invariant**. But it RELOCATES every literal, and the make-pot invocation does not use `--no-location`, so the **pro** `section-editor-kit-pro.pot`'s `#:` location lines and entry order **legitimately change** — the pro `.pot` is NOT byte-identical, and the generator commits the relocated `.pot` as the task's deliverable (so srf-6-1's freshness check stays coherent). Do NOT flag `#:` / ordering churn on the pro `.pot` as a defect. **This is the mirror of Phase 4**: there the free `.pot` re-located and pro stayed byte-identical; here the pro `.pot` re-locates and the **free `.pot` MUST stay byte-identical** (this task touches no free source). A changed/dropped/added/unwrapped pro msgid is a High finding (a real i18n behaviour change); any free `.pot` diff is also a High finding (unexpected free-source touch).

If the stack is up, regenerate and run the location- and order-insensitive set comparison for the pro plugin, plus a byte-identity check for the free plugin:

```bash
cd /data/projects/wp-component-editor/ && make make-pot > /tmp/srf-5-1-makepot.log 2>&1; echo "exit=$?"
# pro: msgid SET must match the committed baseline (locations/order differ — expected):
cd /data/projects/wp-component-editor/ && diff <(git show HEAD:site/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot | rg '^msgid' | sort) <(rg '^msgid' site/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot | sort); echo "pro-set-diff-exit=$?"
# free: untouched → byte-identical:
cd /data/projects/wp-component-editor/ && git diff --stat -- 'site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot'
```

Pass signal: `pro-set-diff-exit=0` (empty pro set-diff) AND an empty free `git diff` — record both. A non-empty pro set-diff is a High finding: capture it verbatim, read the `<`/`>` lines to identify which msgid drifted (dropped, added, or altered), and name the offending migrated entry. Do not `git checkout` the pro `.pot` (its relocation is the intended committed output); if you need a clean tree for a later phase, note it rather than restoring.

If `make make-pot` is sandbox-denied or the stack is down, fall back to a static proof against the source diff: `git diff -- site/web/app/plugins/section-editor-kit-pro/includes/Strings.php` — every `-` line removing a method's `__('literal', …)` must have a matching `+` line placing that identical literal in an array entry or closure, and no `__(`/`sprintf(__(` call may be added or removed net. Confirm no free source appears in `git status` at all. Note which method (regenerate-and-set-diff, or static literal-preservation proof) you used.

## Phase 3: Qualitative Review

View the generator's changes with `git status` and `git diff`. Assess:

1. **Old shape fully removed (`refactors-replace`)** — Read the pro `Strings.php`. Confirm all 28 methods are gone (no shim, no dual path, no commented-out method), replaced by group array methods behind `entries()`. A surviving `public static function` registry method is a High finding — this is a whole-class reshape, so ZERO old methods should remain (unlike the Phase 4 vertical slices, which left un-migrated groups intact).

2. **Aggregate completeness sweep = zero across the pro tree (`enumerate-then-reconcile` + `sweep-table-in-handoff`)** — Run it yourself; do not trust the handoff count alone:
   ```bash
   cd /data/projects/wp-component-editor/ && rg -nP 'Strings::(?!get\b)\w+\(' site/web/app/plugins/section-editor-kit-pro/ -g '*.php'
   ```
   This MUST return **zero matches (exit 1)** across the pro tree (production + tests). Any survivor is an un-migrated old-form call that fatals now the method is gone — High finding. Cross-check the handoff's sweep table against the live result. **Pay special attention to the cross-file / hard-to-see caller**: confirm `section-editor-kit-pro.php:~95`'s `\SEKPro\Strings::versionGuardNotice(...)` (the deactivation-guard caller) was rewritten to `\SEKPro\Strings::get('versionGuardNotice', $required)` — it fires only when the free plugin is missing/old, so a survivor here escapes normal testing. Pair with `rg -n "Strings::get\(" site/web/app/plugins/section-editor-kit-pro/ -g '*.php'` to confirm the getter form landed. (The free tree legitimately still has `SEK\Strings::get(...)` calls — do not flag those; scope to the pro tree.)

3. **Role-key convention adherence + global uniqueness + rename-ledger completeness** — Read `conventions/rename-ledger-pro.md` and the naming-convention doc. Confirm: (a) the ledger has a row for each of the 28 migrated methods (completeness — cross-check against the removed methods); (b) each new key is a flat camelCase **role** name, not an echo of the wording, and not defensively group-prefixed — a key named after its literal is a Medium finding (many pro names were already role-named and legitimately kept as "No change needed" — that is correct, not a finding); (c) **keys are globally unique across the whole merged `entries()` map** (rule 2, amended to global uniqueness in srf-4-review) — verify `rg -oP "^\s*'\K[a-zA-Z0-9_]+(?='\s*=>)" site/web/app/plugins/section-editor-kit-pro/includes/Strings.php | sort | uniq -d` returns nothing, and the distinct-key count equals the 28 ledger rows. A cross-group duplicate key (`array_merge` silently drops the earlier entry, making one literal unreachable) is a **High** finding. A missing ledger row for a migrated method is a Medium finding.

4. **Cross-source schema parity with the free canonical class (`cross-source-schema-parity`, weight 5)** — This is the phase-5-distinctive check. Read the completed free `site/web/app/plugins/section-editor-kit/includes/Strings.php` and compare the pro reshape's SHAPE against it: `use SEK\Core\Support\ArrayRegistry;` + in-class `use ArrayRegistry;`; `entries()` as a flat `array_merge()` of `protected static function <group>(): array` methods each carrying a `/** @return array<string, string|\Closure> */` docblock + banner comment; constant entries as `'roleKey' => __('literal', self::DOMAIN)`; the parameterized entry as `fn (Type $arg): string => sprintf(__('…', self::DOMAIN), $arg)`. A pro reshape that invents a divergent shape (e.g. a single flat array instead of grouped methods, a missing `@return` docblock convention, a different closure signature style, a memoized supplier) is a Medium finding (parity drift the pattern was meant to prevent) — quote the specific divergence. Byte-symmetry of the STRUCTURE is what you check; the literals and keys are pro-specific and legitimately differ.

5. **Closure for the one parameterized entry, constants for the rest** — Confirm `versionGuardNotice` is stored as a `\Closure` keeping `sprintf(__('…%s…', self::DOMAIN), $required)` inline and resolves via `Strings::get('versionGuardNotice', $required)` at `section-editor-kit-pro.php`. Confirm the other 27 migrated entries are plain constant strings. **There are NO `_n()` plurals in the pro class** — a manufactured plural is a finding. A constant turned into a needless closure, or the closure broken (variable/wrapped-later literal, placeholder outside the literal), is a finding (High if it breaks extraction — the `.pot` set-diff should also catch it).

6. **`entries()`/group methods built at call time, no memoization** — `rg -n 'static \$' site/web/app/plugins/section-editor-kit-pro/includes/Strings.php` should return nothing. A memoized `entries()` or group method is a High finding — it freezes translated bytes and breaks `switch_to_locale()`.

7. **No out-of-scope i18n polish** — Confirm the reshape did NOT add `/* translators: */` comments, reorder placeholders (`%s` → `%1$s`), or change any literal's bytes. Such a change is out-of-scope for this container reshape and would alter the extracted `.pot` (the msgid-set-diff catches byte-level literal changes; a bare added translators comment would change `.pot` bytes without changing the msgid set — inspect the pro `.pot` diff for unexpected `#.` translator-comment lines if the set-diff is clean but you suspect polish crept in). The srf-2-2 pro make-pot warning is a legitimately-open coordination note owned by a later i18n-polish task; confirm the generator re-carried rather than resolved it.

8. **Scope containment** — The diff touches ONLY the pro tree: `section-editor-kit-pro/includes/Strings.php`, its call sites (`AdminPages.php`, `DocsHelpTabs.php`, `Bootstrap.php`, `section-editor-kit-pro.php`), the affected pro test(s), and the new `conventions/rename-ledger-pro.md`. Any edit to the free `SEK\Strings` class, `DocsLinks.php`, the `ArrayRegistry` trait, the free `.pot`, or any other free source is a High finding (this task mirrors the free shape, it does not edit free source).

## Boundaries

You do NOT modify files, run git state-changing commands (beyond the diagnostic stash/checkout noted above, which you restore), or fix issues yourself. You assess and report. Capture every failed check's output verbatim.

## Output

Write your result using the evaluator-result handoff format at `.context/praxis/templates/handoff/evaluator-result.md` — one entry per check (php-test with its command/exit/output; the `.pot` msgid-set-integrity result — pro set-diff + free byte-identity — and method used; type-check, lint, build, browser marked `not-applicable`), the qualitative findings, and the verdict.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`.
