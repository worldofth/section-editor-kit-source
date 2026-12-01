# Evaluator: srf-2-1 — Shared ArrayRegistry strict-getter trait + unit tests

You are an evaluator. You run the mechanical PHP gate and a qualitative review of the generator's new trait and test in a single integrated assessment. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts in the default directory.

Read the generator's handoff (`handoffs/generator-result.md`) first to know which files it created and what it claims. Read the task's `validations` array from `.context/praxis/specs/string-registry-and-php-floor/tasks/index.yaml` — it is `[php-test]`. Read the canonical commands from `.context/praxis/config/commands.json` (do not hardcode command strings); `php-test` maps to `make test`.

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
cd /data/projects/wp-component-editor/ && make test > /tmp/srf-2-1-make-test.log 2>&1; echo "exit=$?"
```

Read `/tmp/srf-2-1-make-test.log` (Read near end-of-file for the PHPUnit summary block) rather than re-running. `make test` runs BOTH the free suite and the premium suite (the premium suite runs via `WP_TESTS_LOAD_SEK_PRO=1` — Makefile). Confirm the aggregate `OK (N tests, M assertions)` line is green with both suites run.

### Confirm the new test class was actually discovered (do NOT infer from dot-progress)

The new `ArrayRegistryTest` runs in the **free** suite, and it is a brand-new file in a brand-new `tests/Support/` subdirectory — the highest-risk autoload/discovery case. PHPUnit's default dot-progress prints one character per test and **never** names classes or methods, and the aggregate `OK (N tests…)` line can stay green off the *other* pre-existing tests even if `tests/Support/ArrayRegistryTest.php` silently failed to autoload and contributed zero tests. So "the suite is green" is NOT evidence the new class ran. Verify discovery explicitly with a targeted, named invocation in the same php-cli container `make test` uses (`make test` defaults to `SITE=premium` → compose dir `docker/premium-site`; the free plugin is bind-mounted into that container):

```bash
cd /data/projects/wp-component-editor/docker/premium-site && docker compose exec -T php-cli bash -c \
  'cd /var/www/html/web/app/plugins/section-editor-kit && vendor/bin/phpunit --testdox --filter ArrayRegistryTest'
```

`--testdox` prints the class name and each test as a human-readable line, so you can confirm `ArrayRegistryTest` was discovered AND that its test methods (constant / closure / count-branch / unknown-key-throws) each show as passing. `--list-tests` is an acceptable alternative to confirm discovery without executing. If `docker compose exec` is sandbox-denied, fall back to: (a) confirm `tests/Support/` is within the free `phpunit.xml.dist` testsuite path (so the file is auto-discovered), and (b) grep the make-test log for an autoload/`No tests executed`/`Class not found` error naming `ArrayRegistryTest` — the absence of such an error plus the testsuite-path confirmation is the fallback signal. Note in the result which method you used. Do not infer discovery from the aggregate count alone.

If the mechanical check fails, capture the full error output verbatim (never summarize), skip the qualitative phase, and write verdict `iterate` (or `fail` on iteration 3). A failed gate is `iterate`/`fail` regardless of whether the failure looks pre-existing — use `git stash` / re-run / `git stash pop` only as a diagnostic to attribute cause, never to shift the verdict to `pass`. (Per `test-failures-never-out-of-scope`: green is green, red is red, no yellow.)

## Phase 2: Qualitative Review

View the generator's changes with `git status` (the trait and test are new/untracked — Read them directly) and `git diff` for any modified file. Assess:

1. **`get()` behaviour correctness** — Read `packages/sek-core/src/Support/ArrayRegistry.php` and confirm the exact contract:
   - Uses `static::entries()` (late static binding), NOT `self::entries()`.
   - Key-presence uses `array_key_exists`, not `isset`.
   - Unknown key: throws `\OutOfBoundsException` under `defined('WP_DEBUG') && WP_DEBUG`; otherwise `error_log(...)` **and returns `$key`** (a visible non-empty sentinel — flag any `return ''` / silent-empty path as a High finding, it defeats the whole design).
   - Present key: `return $value instanceof \Closure ? $value(...$args) : $value;` — closure resolves with the variadic args spread; constant returns verbatim.
   - Return type is `string`; signature is `public static function get(string $key, mixed ...$args): string`.
2. **No memoization** — Confirm no static cache variable freezes `entries()` or resolved values. `rg -n 'static \$' packages/sek-core/src/Support/ArrayRegistry.php` should return nothing. A memo is a locale-switch-staleness correctness bug (a `switch_to_locale()` mid-request would serve stale translated bytes); flag any caching as a High finding.
3. **Trait style parity with sek-core** — The trait carries `declare(strict_types=1)`, a blank line before/after it, `namespace SEK\Core\Support;`, and Allman braces on the `trait` declaration, matching `ExtensionRegistry.php`. `entries()` is declared `abstract protected static function entries(): array` and is NOT implemented in the trait.
4. **Test convention + coverage** — Read `tests/Support/ArrayRegistryTest.php`:
   - Convention: `namespace SEK\Tests\Support;`, **no** `declare(strict_types=1)`, `extends \WP_UnitTestCase`, `assertSame` expected-first — matching the free-plugin test convention (NOT the sek-core strict-types convention).
   - Coverage: constant-verbatim, single-arg closure, multi-arg closure (`...$args` spread), count-branch singular-vs-plural, and unknown-key-throws (`expectException(\OutOfBoundsException::class)`). The unknown-key-returns-sentinel-when-`WP_DEBUG`-false branch is hard to reach under the WP test bootstrap (which defines `WP_DEBUG` true); confirm the generator either exercised it honestly or documented it as covered-by-inspection — do NOT treat an honestly-documented by-inspection note as a gap, but DO flag any faked/hollow assertion claiming to cover it.
5. **Scope containment** — The diff creates ONLY `src/Support/ArrayRegistry.php` and `tests/Support/ArrayRegistryTest.php` (plus their directories). Flag any edit to `DocsLinks.php`, `Strings.php`, call sites, or a premature `scripts`/`require-dev`/`phpunit.xml` addition to sek-core (all out of scope — Phases 3–5 own the conversions).

## Boundaries

You do NOT modify files, run git state-changing commands, or fix issues yourself. You assess and report. Capture every failed check's output verbatim.

## Output

Write your result using the evaluator-result handoff format at `.context/praxis/templates/handoff/evaluator-result.md` — one entry per check (php-test with its command/exit/output; type-check, lint, build, browser marked `not-applicable`), the qualitative findings, and the verdict.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`.
