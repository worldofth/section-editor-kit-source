# Evaluator: srf-4-2 — Config/error-prefix family + ConfigFormHandler/AssetLoader/MetaBox

You are an evaluator. You run the mechanical PHP gate, a `.pot` msgid-set integrity check, and a qualitative review of the second free-Strings slice in a single integrated assessment. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator's handoff (`handoffs/generator-result.md`) first — its per-method sweep table, the appended ledger rows, and its `.pot` outcome. Read the task's `validations` array (`[php-test]`) from `.context/praxis/specs/string-registry-and-php-floor/tasks/index.yaml` and the canonical commands from `.context/praxis/config/commands.json` (`php-test` → `make test`).

> **Search-tool discipline**: `grep` is aliased to `rp`; never invoke `grep`/`grep -E` on the host shell — use the Grep tool or `rg`. Inside `docker exec ... sh -c '...'`, `rg` is not installed — use the container's `grep`.

## Phase 1: Mechanical Check (php-test only)

Type-check/lint/build (TypeScript) and browser are **not applicable** — mark each `not-applicable`.

### Docker preflight (mandatory)

```bash
cd /data/projects/wp-component-editor/ && make ps
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

Idempotent. If `make up` is sandbox-denied, fall back to `make ps`/`make isAccessible` and note it. On a preflight failure, capture output verbatim, set php-test `failed`, verdict `iterate` (or `fail` on iteration 3).

### Run make test

```bash
cd /data/projects/wp-component-editor/ && make test > /tmp/srf-4-2-make-test.log 2>&1; echo "exit=$?"
```

Read the log near end-of-file for the PHPUnit summary. `make test` runs both suites (premium via `WP_TESTS_LOAD_SEK_PRO=1`). Confirm the aggregate `OK (N tests, M assertions)` is green with both run. `ConfigFileManagerTest`'s error-prefix output assertions (esc_html on the composed literals) are the key right-string guard — they must stay green through the reshaped getter. A red gate is `iterate`/`fail` regardless of "baseline" (`test-failures-never-out-of-scope`: green is green, red is red). Capture failures verbatim, skip remaining phases, verdict `iterate` (or `fail` on iteration 3).

## Phase 2: `.pot` msgid-set integrity check (extraction-integrity guard — NOT byte-identity)

Strings is i18n; every migrated literal stays verbatim inside its `__()`/`sprintf(__())` call, so the extracted **msgid set is invariant**. But the reshape relocates literals (make-pot uses no `--no-location`), so the free `.pot`'s `#:` lines and order churn and the generator commits the relocated free `.pot` — do NOT flag that churn. The pro `.pot` is untouched → byte-identical. Assert: free msgid set unchanged, pro byte-identical. A changed/dropped/added msgid is a High finding.

```bash
cd /data/projects/wp-component-editor/ && make make-pot > /tmp/srf-4-2-makepot.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && diff <(git show HEAD:site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | rg '^msgid' | sort) <(rg '^msgid' site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | sort); echo "free-set-diff-exit=$?"
cd /data/projects/wp-component-editor/ && git diff --stat -- 'site/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot'
```

Pass: `free-set-diff-exit=0` AND empty pro `git diff` — record both. A non-empty free set-diff → capture the `<`/`>` lines verbatim, name the drifted migrated entry, High finding. Do not `git checkout` the free `.pot` (its relocation is the intended committed output). If the stack is down or make-pot is denied, use the static literal-preservation proof: in `git diff -- .../includes/Strings.php`, every removed method's `__('literal', …)` reappears byte-identical in an array entry or closure, no gettext call added/removed net. Note which method you used.

## Phase 3: Qualitative Review

`git status` / `git diff`. Assess:

1. **Migrated slice removed (`refactors-replace`)** — the 11 methods in your 4 groups are gone (no shim/dual-path/commented-out), replaced by group array methods extending `entries()`. srf-4-3's 48 methods SHOULD still be present (correct for a vertical slice). A surviving migrated method is a High finding.
2. **Scaffold extended, not re-scaffolded** — confirm the generator added its groups to srf-4-1's existing `entries()` `array_merge` rather than rebuilding it. A duplicated/rebuilt scaffold is a Medium finding.
3. **Per-method sweep (`enumerate-then-reconcile` + `sweep-table-in-handoff`)** — run it yourself:
   ```bash
   cd /data/projects/wp-component-editor/ && rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'
   ```
   Non-zero is expected (srf-4-3's methods). What must hold: **zero hits for each of the 11 migrated names**. Confirm the shared error-prefix methods (`failedToParseSectionConfig`/`failedToParsePostTypeConfig`) had BOTH callers (ConfigLoader + ConfigFileManager) rewritten — `rg -n "Strings::failedToParseSectionConfig\(" -g '*.php'` etc. return nothing. A surviving old-form call is a High finding.
4. **Role-key convention + global uniqueness + ledger completeness** — read the appended rows in `conventions/rename-ledger-free.md`: a row per migrated method, each key a flat camelCase role name (not wording, not group-prefixed). Missing row → Medium; wording-echo key → Medium. Confirm **global key uniqueness across the whole merged `entries()`** (including srf-4-1's keys) — `array_merge` silently drops an earlier entry on a cross-group collision, so a duplicate key anywhere is a **High** finding: `rg -oP "^\s*'\K[a-zA-Z0-9_]+(?='\s*=>)" site/web/app/plugins/section-editor-kit/includes/Strings.php | sort | uniq -d` must return nothing.
5. **Closures for the 6 parameterized entries, constants for the 5 rest** — the `sprintf(__())` entries (`failedTo*` ×3, `duplicateSectionHandle`, `migrationConflict`, `invalidJsonData`) are multi-arg `\Closure`s with the call inline; the other 5 are constants. A parameterized entry left constant (breaking the arg call) or a placeholder outside its literal is a High/Medium finding.
6. **No memoization** — `rg -n 'static \$' site/web/app/plugins/section-editor-kit/includes/Strings.php` returns nothing (High finding if a cache appears).
7. **`ConfigFileManagerTest` error-prefix assertions unchanged** — the diff must not alter their expected composed-output literals (only the underlying getter path changed). Altered expected strings → High finding. Confirm any folded coverage for still-unasserted error/notice surfaces landed.
8. **Scope containment** — diff touches `Strings.php` (your groups + merge extension), your 5 consumer files, `ConfigFileManagerTest.php` (+ any folded-coverage test), and the appended ledger. Flag edits to srf-4-3's methods, the trait, `DocsLinks.php`, the `.pot` files, or unrelated files.

## Boundaries

You do NOT modify files or fix issues (beyond the diagnostic stash/checkout you restore). Capture every failed check verbatim.

## Output

Write your result using `.context/praxis/templates/handoff/evaluator-result.md` (per-check entries; php-test; `.pot` result + method; TS checks + browser `not-applicable`; qualitative findings; verdict). Then write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
