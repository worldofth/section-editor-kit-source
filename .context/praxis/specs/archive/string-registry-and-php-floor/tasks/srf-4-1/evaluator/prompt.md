# Evaluator: srf-4-1 — Free Strings scaffold + AdminPages chrome clusters

You are an evaluator. You run the mechanical PHP gate, a `.pot` msgid-set integrity check, and a qualitative review of the first free-Strings slice in a single integrated assessment. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts in the default directory.

Read the generator's handoff (`handoffs/generator-result.md`) first to know which files it changed and what it claims — especially its per-method sweep table, the rename-ledger path, and its `.pot` outcome. Read the task's `validations` array from `.context/praxis/specs/string-registry-and-php-floor/tasks/index.yaml` — it is `[php-test]`. Read the canonical commands from `.context/praxis/config/commands.json` (do not hardcode command strings); `php-test` maps to `make test`.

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
cd /data/projects/wp-component-editor/ && make test > /tmp/srf-4-1-make-test.log 2>&1; echo "exit=$?"
```

Read `/tmp/srf-4-1-make-test.log` (Read near end-of-file for the PHPUnit summary block) rather than re-running. `make test` runs BOTH the free suite and the premium suite (premium via `WP_TESTS_LOAD_SEK_PRO=1`). Confirm the aggregate `OK (N tests, M assertions)` line is green with both suites run. This task rewrites `AdminPagesTest` call forms and ADDS capability/security message-text coverage; those assertions exercising the getter-form values are the right-string-right-place guard. A red gate is `iterate`/`fail` regardless of whether the failure looks pre-existing — use `git stash` / re-run / `git stash pop` only as a diagnostic to attribute cause, never to shift the verdict to `pass`. Per `test-failures-never-out-of-scope`: green is green, red is red, no yellow.

If the mechanical check fails, capture the full error output verbatim (never summarize), skip the remaining phases, and write verdict `iterate` (or `fail` on iteration 3).

## Phase 2: `.pot` msgid-set integrity check (the extraction-integrity guard — NOT byte-identity)

`Strings` IS i18n. The reshape keeps every literal verbatim inside its `__()`/`sprintf(__())` gettext call, so the extracted **msgid/msgid_plural set is invariant**. But it RELOCATES every literal, and the make-pot invocation does not use `--no-location`, so the free `section-editor-kit.pot`'s `#:` location lines and entry order **legitimately change** — the free `.pot` is NOT byte-identical, and the generator commits the relocated `.pot` as the task's deliverable (so srf-6-1's freshness check stays coherent). Do NOT flag `#:` / ordering churn on the free `.pot` as a defect. What you assert is that the **msgid set did not change**: a changed/dropped/added/unwrapped msgid is a High finding (a real i18n behaviour change). The PRO `.pot` is untouched by this phase and MUST stay byte-identical.

If the stack is up, regenerate and run the location- and order-insensitive set comparison for the free plugin, plus a byte-identity check for the pro plugin:

```bash
cd /data/projects/wp-component-editor/ && make make-pot > /tmp/srf-4-1-makepot.log 2>&1; echo "exit=$?"
# free: msgid/msgid_plural SET must match the committed baseline (locations/order differ — expected):
cd /data/projects/wp-component-editor/ && diff <(git show HEAD:site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | rg '^msgid' | sort) <(rg '^msgid' site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | sort); echo "free-set-diff-exit=$?"
# pro: untouched → byte-identical:
cd /data/projects/wp-component-editor/ && git diff --stat -- 'site/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot'
```

Pass signal: `free-set-diff-exit=0` (empty free set-diff) AND an empty pro `git diff` — record both. A non-empty free set-diff is a High finding: capture it verbatim, read the `<`/`>` lines to identify which msgid drifted (dropped, added, or altered), and name the offending migrated entry. Do not `git checkout` the free `.pot` (its relocation is the intended committed output); if you need a clean tree for a later phase, note it rather than restoring.

If `make make-pot` is sandbox-denied or the stack is down, fall back to a static proof against the source diff: `git diff -- site/web/app/plugins/section-editor-kit/includes/Strings.php` — every `-` line removing a method's `__('literal', …)` must have a matching `+` line placing that identical literal in an array entry or closure, and no `__(`/`sprintf(__(`/`_n(` call may be added or removed net. Note which method (regenerate-and-set-diff, or static literal-preservation proof) you used.

## Phase 3: Qualitative Review

View the generator's changes with `git status` and `git diff`. Assess:

1. **Old shape removed for the migrated slice (`refactors-replace`)** — Read `Strings.php`. Confirm the 49 methods in the 8 migrated clusters are gone (no shim, no dual path, no commented-out method), replaced by group array methods behind `entries()`. A surviving migrated method is a High finding. The 59 un-migrated methods (srf-4-2/srf-4-3's groups) SHOULD still be present as static methods — their presence is correct for a vertical slice, not a finding.

2. **Per-method completeness sweep (`enumerate-then-reconcile` + `sweep-table-in-handoff`)** — Run the sweep yourself; do not trust the handoff count alone:
   ```bash
   cd /data/projects/wp-component-editor/ && rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'
   ```
   This will NOT be zero (un-migrated methods remain) — that is expected. What must hold: **zero hits for any of the 49 migrated method names**. Cross-check the handoff's sweep table against the live result — for each migrated old name, confirm `rg -n "Strings::<oldName>\(" -g '*.php'` returns nothing (a surviving old-form call fatals now that the method is gone — High finding). Pay special attention to cross-file callers: confirm `anErrorOccurred`'s caller in `ConfigFormHandler.php` (and any other `Shared by…` method's cross-file callers) was rewritten. Pair with `rg -n "Strings::get\(" -g '*.php'` to confirm the getter form landed.

3. **Role-key convention adherence + global uniqueness + rename-ledger completeness** — Read `conventions/rename-ledger-free.md` and the naming-convention doc. Confirm: (a) the ledger has a row for each of the 49 migrated methods (completeness — cross-check against the removed methods); (b) each new key is a flat camelCase **role** name, not an echo of the wording, and not defensively group-prefixed (per convention rules 1–3) — a key named after its literal (`saveConfigButton` kept verbatim instead of `saveButton`) is a Medium finding; (c) **keys are globally unique across the whole merged `entries()` map** — `Strings::get('key')` is a flat lookup and `array_merge` silently drops an earlier entry on a cross-group key collision, so two entries sharing a key (even across different group methods) is a **High** finding (one literal is unreachable). Verify by collecting all array keys and checking for duplicates, e.g. `rg -oP "^\s*'\K[a-zA-Z0-9_]+(?='\s*=>)" site/web/app/plugins/section-editor-kit/includes/Strings.php | sort | uniq -d` returns nothing. A missing ledger row for a migrated method is a Medium finding (the completeness artefact is incomplete).

4. **Closures for the parameterized minority, constants for the rest** — Confirm the 8 parameterized entries (`directoryPath*` ×5, `fieldType*Error/Collision` ×3) are stored as `\Closure`s keeping `sprintf(__('…%s…', self::DOMAIN), $arg)` inline, and resolve via `Strings::get('key', $arg)` at their call sites. Confirm the other 41 migrated entries are plain constant strings. A parameterized entry left as a constant (breaking the arg call), or a constant turned into a needless closure, is a Medium finding. Every `%s`/`%d` placeholder must sit inside the literal (no bare-literal-wrapped-in-a-loop) — a High finding if violated (it breaks extraction, which the `.pot` diff should also catch).

5. **`entries()`/group methods built at call time, no memoization** — `rg -n 'static \$' site/web/app/plugins/section-editor-kit/includes/Strings.php` should return nothing. A memoized `entries()` or group method is a High finding — it freezes translated bytes and breaks `switch_to_locale()`, and it poisons the pattern srf-4-2/srf-4-3/Phase 5 copy.

6. **Folded capability/security coverage landed** — Confirm `AdminPagesTest` gained assertions covering the capability/security message family's *text* through the getter (not just the pre-existing `wp_die`-fired path). Absent coverage is a Medium finding (the task's folded-coverage requirement, A5).

7. **Scope containment** — The diff touches `Strings.php` (only the 8 migrated groups + the scaffold + class docblock), the migrated methods' call sites (mostly `AdminPages.php`, plus cross-file callers like `ConfigFormHandler.php`), `AdminPagesTest.php`, and the new `rename-ledger-free.md`. Flag any edit to an un-migrated group's methods, the `ArrayRegistry` trait, `DocsLinks.php`, the `.pot` files, or an unrelated file as a finding.

## Boundaries

You do NOT modify files, run git state-changing commands (beyond the diagnostic stash/checkout noted above, which you restore), or fix issues yourself. You assess and report. Capture every failed check's output verbatim.

## Output

Write your result using the evaluator-result handoff format at `.context/praxis/templates/handoff/evaluator-result.md` — one entry per check (php-test with its command/exit/output; the `.pot` msgid-set-integrity result — free set-diff + pro byte-identity — and method used; type-check, lint, build, browser marked `not-applicable`), the qualitative findings, and the verdict.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`.
