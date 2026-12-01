# Evaluator: srf-3-1 — Convert DocsLinks to array + trait

You are an evaluator. You run the mechanical PHP gate, a `.pot` byte-identity check, and a qualitative review of the DocsLinks conversion in a single integrated assessment. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts in the default directory.

Read the generator's handoff (`handoffs/generator-result.md`) first to know which files it changed and what it claims (especially its before→after completeness-sweep counts and its `.pot` outcome). Read the task's `validations` array from `.context/praxis/specs/string-registry-and-php-floor/tasks/index.yaml` — it is `[php-test]`. Read the canonical commands from `.context/praxis/config/commands.json` (do not hardcode command strings); `php-test` maps to `make test`.

> **Search-tool discipline**: `grep` is aliased to `rp` in the user's zsh config — never invoke `grep`/`grep -E` on the host shell; use the Grep tool or `rg` directly. Inside a `docker exec ... sh -c '...'` probe, `rg` is NOT installed — use the container's own `grep` there.

## Phase 1: Mechanical Check (php-test only)

The only mechanical check for this task is `php-test`. Type-check, lint, and build (TypeScript) are **not applicable** — this task touches no `.ts`/`.tsx` source; mark each `not-applicable`. There is no browser phase (no user-facing UI flow) — mark browser `not-applicable`.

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
cd /data/projects/wp-component-editor/ && make test > /tmp/srf-3-1-make-test.log 2>&1; echo "exit=$?"
```

Read `/tmp/srf-3-1-make-test.log` (Read near end-of-file for the PHPUnit summary block) rather than re-running. `make test` runs BOTH the free suite and the premium suite (the premium suite runs via `WP_TESTS_LOAD_SEK_PRO=1` — Makefile). Confirm the aggregate `OK (N tests, M assertions)` line is green with both suites run. This task rewrites `DocsLinksTest`, `DocsHelpTabsTest` (free + pro), `AdminPagesTest`, and `SettingsTest` call forms; those suites exercising the getter-form values are the right-string-right-place guard. A red gate is `iterate`/`fail` regardless of whether the failure looks pre-existing — use `git stash` / re-run / `git stash pop` only as a diagnostic to attribute cause, never to shift the verdict to `pass`. (Per `test-failures-never-out-of-scope`: green is green, red is red, no yellow.)

If the mechanical check fails, capture the full error output verbatim (never summarize), skip the remaining phases, and write verdict `iterate` (or `fail` on iteration 3).

## Phase 2: `.pot` byte-identity check (the non-i18n guard)

DocsLinks is non-i18n — its values are bare URL slugs, never wrapped in a gettext call — so regenerating the `.pot` baselines after the conversion must produce **byte-identical** files. A `.pot` diff means a slug was accidentally wrapped in `__()`/`esc_html__()`/etc., which is a High finding (it corrupts the reshape-phase diff guard this spec depends on and would be an actual i18n behaviour change).

If the stack is up, regenerate into the tree and diff against the committed baselines:

```bash
cd /data/projects/wp-component-editor/ && make make-pot > /tmp/srf-3-1-makepot.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && git diff --stat -- '**/languages/*.pot'
cd /data/projects/wp-component-editor/ && git diff -- '**/languages/*.pot' | head -100
```

A clean (empty) `git diff` on both `section-editor-kit.pot` and `section-editor-kit-pro.pot` is the pass signal — record it in the result. If a diff appears, capture it verbatim and set a High finding; the conversion introduced an unintended gettext wrap. Restore the tree afterward (`git checkout -- '**/languages/*.pot'`) so you leave no working-tree churn — but note `git checkout` may be sandbox-denied; if so, record that the regenerated `.pot` is unchanged and leave it.

If `make make-pot` is sandbox-denied or the stack is down, fall back to a static proof: confirm the conversion added **no** gettext call to `DocsLinks.php` OR to any file the diff touched. First check DocsLinks.php — `rg -n "__\(|esc_html__\(|esc_attr__\(|_e\(|_n\(|_x\(" site/web/app/plugins/section-editor-kit/includes/DocsLinks.php` must return nothing. Then, because a stray gettext wrap could in principle land at a rewritten call site too (a test or `AdminPages.php`), scan the diff itself for an ADDED gettext call: `git diff | rg -n '^\+.*(__\(|esc_html__\(|esc_attr__\(|_e\(|_n\(|_x\()'` must return nothing (an added line introducing a translation call in any touched file is the failure). A conversion with zero added gettext calls cannot change either `.pot`. Note in the result which method (regenerate-and-diff, or static no-gettext proof) you used.

## Phase 3: Qualitative Review

View the generator's changes with `git status` and `git diff`. Assess:

1. **Old shape fully removed (`refactors-replace`)** — Read `site/web/app/plugins/section-editor-kit/includes/DocsLinks.php`. Confirm it `use`s `SEK\Core\Support\ArrayRegistry`, implements `protected static function entries(): array` returning the array, and has **zero** `public static function` registry methods left. A single surviving old method, a compatibility shim, or a commented-out method is a High finding — the refactor must be a clean cut, not an addition.

2. **Completeness sweep reaches zero (`enumerate-then-reconcile-for-completeness-contracts`)** — Run the inventory-independent sweep yourself; do not trust the handoff's count alone:
   ```bash
   cd /data/projects/wp-component-editor/ && rg -nP 'DocsLinks::(?!get\b)\w+\(' -g '*.php'
   ```
   This must return **zero matches (exit 1)** across free + pro, production + tests + the Strings.php docblocks. If it returns any hits, they are un-migrated survivors — a High finding (a surviving executable old-form call site fatals at runtime now that the method is gone; a surviving Strings.php docblock is a completeness-contract miss). The 11 `/** … DocsLinks::method(). */` docblock references inside `Strings.php` are in this sweep surface by design — verify they were rewritten to the getter form, not left stale. Pair with `rg -n "DocsLinks::get\(" -g '*.php'` to confirm the getter form actually landed.

3. **Byte-identical slug parity** — The 15 keys must be retained verbatim (no renaming — DocsLinks is out of the naming-convention doc's scope) and every slug value byte-identical to the pre-conversion method returns. `DocsLinksTest.php`'s value assertions (rewritten to `DocsLinks::get('method')` with unchanged expected literals) are the guard — confirm the expected literals were NOT altered (the diff should change only the call form on those lines, never the expected string). Spot-check two or three keys against the git diff of `DocsLinks.php` and the test.

4. **`fieldTypeAnchor` is the one closure** — Confirm `fieldTypeAnchor` is stored as a `\Closure` (`fn (string $type) => 'reference/field-types-catalogue/#' . $type` or equivalent) and resolves via `DocsLinks::get('fieldTypeAnchor', 'map')` at its call sites (free `DocsHelpTabs.php`, `Settings.php`, and the test). Confirm the other 14 entries are plain constant strings, not closures. A constant slug turned into a closure, or `fieldTypeAnchor` left as a string (which would break the one-arg call), is a Medium finding.

5. **`entries()` built at call time, no memoization** — Confirm `entries()` returns the array literal directly from the method body (not a `const`, not a cached `static $x`). `rg -n 'static \$' site/web/app/plugins/section-editor-kit/includes/DocsLinks.php` should return nothing. (The trait already forbids memoization; this confirms the consumer didn't reintroduce it.)

6. **Class docblock updated** — The class-level docblock should describe the new array + strict-getter shape, not the old "Mirrors the Strings.php static-method convention" method-per-value framing, and should preserve the "verify slugs against the live docs sidebar / built catalogue before trusting them" provenance guidance (moved to the class docblock or an inline comment on the closure entry). A docblock still describing the deleted method shape is a Low finding.

7. **Scope containment** — The diff touches only `DocsLinks.php`, its call sites (free AdminPages/DocsHelpTabs/Settings, pro DocsHelpTabs), the 11 Strings.php docblocks, and the four test files. Flag any edit to `Strings.php`'s actual string methods, the `ArrayRegistry` trait, the `.pot` files, or an unrelated file as a finding.

## Boundaries

You do NOT modify files, run git state-changing commands (beyond the diagnostic stash/checkout noted above, which you restore), or fix issues yourself. You assess and report. Capture every failed check's output verbatim.

## Output

Write your result using the evaluator-result handoff format at `.context/praxis/templates/handoff/evaluator-result.md` — one entry per check (php-test with its command/exit/output; the `.pot` byte-identity result and method used; type-check, lint, build, browser marked `not-applicable`), the qualitative findings, and the verdict.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`.
