# Generator Result — srf-2-1

## What was implemented

Built the shared `SEK\Core\Support\ArrayRegistry` trait — the single strict-getter
retrieval contract that Phases 3–5 of the spec will `use` to reshape `DocsLinks`
and the free/pro `Strings` registries into keyed arrays. The trait declares one
abstract supplier, `entries(): array`, and one concrete method, `get(string $key,
mixed ...$args): string`, implementing exactly the behaviour prescribed in the
task: fetch `entries()` fresh via `static::entries()` on every call (no
memoization), fail loud on an unknown key (`\OutOfBoundsException` under
`WP_DEBUG`, else `error_log()` + return the key itself as a visible sentinel —
never `''`), and resolve a known key by invoking it as a `\Closure` with
`...$args` spread in or returning the stored constant string verbatim.

Paired it with a new PHPUnit test, `ArrayRegistryTest`, in the free plugin's
suite (sek-core carries no test harness of its own — this is the documented,
intentional home). The test file defines a small in-file fixture class
(`ArrayRegistryFixture`) that `use`s the trait and supplies four entry shapes
(constant, single-arg closure, two-arg closure, count-branching closure) and
exercises all of them plus the throwing unknown-key branch.

No design decisions deviated from the prompt's exact prescription — the trait's
`get()` body is a direct transcription of the three numbered steps in the task.

## Files changed

- `/data/projects/wp-component-editor/packages/sek-core/src/Support/ArrayRegistry.php` — new file. Declares `trait ArrayRegistry` in `namespace SEK\Core\Support`, `declare(strict_types=1)`, Allman braces, abstract `entries()`, and `get()` with the loud-on-missing + closure-resolution + no-memoization contract.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/Support/ArrayRegistryTest.php` — new file. `namespace SEK\Tests\Support`, no `declare(strict_types=1)`, extends `\WP_UnitTestCase`, defines `ArrayRegistryFixture` and six `test_*` methods (`assertSame` expected-first).

Two new directories created as part of this task: `packages/sek-core/src/Support/` and `site/web/app/plugins/section-editor-kit/tests/Support/`.

## Static-context declined for the four canonical files

The task's Runtime-read list named four files to confirm conventions against.
All four were read live from the working tree rather than from any staged
static-context snapshot, per the task's own instruction ("Read these before
writing"):

- `packages/sek-core/src/Contracts/ExtensionRegistry.php` — confirmed the header order (`<?php`, blank line, `declare(strict_types=1);`, blank line, `namespace ...;`), Allman-brace `interface`/`trait` declaration, and docblock style the trait mirrors.
- `packages/sek-core/composer.json` — confirmed the `SEK\Core\` PSR-4 root at `src/` and the absence of `autoload-dev`/`require-dev`/`scripts` (none added).
- `site/web/app/plugins/section-editor-kit/tests/DocsLinksTest.php` — confirmed the `SEK\Tests` namespace shape, the **no** `declare(strict_types=1)` header (test files omit it; only sek-core's `src/` uses it), `extends \WP_UnitTestCase`, and `assertSame` expected-first assertion order.
- `site/web/app/plugins/section-editor-kit/composer.json` — confirmed `SEK\Tests\` → `tests/` via `autoload-dev`, so `tests/Support/ArrayRegistryTest.php` resolves to namespace `SEK\Tests\Support`. Also cross-checked `tests/Migrations/PathTest.php` as a second subdirectory precedent (it happens to carry `declare(strict_types=1)`, but the task's explicit instruction points at `DocsLinksTest.php`'s no-`declare` convention, which this file follows).

No staged/frozen copies of these four files existed for this task — the reads above were direct filesystem reads at generation time, so "declined" here means "no static-context snapshot was offered or used," not "a snapshot was available and skipped."

## Unknown-key-when-WP_DEBUG-false branch coverage

**Covered by inspection, not execution.** The WP core test bootstrap
(`tests/bootstrap.php` → WP's own `wp-tests-config.php`, confirmed live inside
the running container at `/tmp/wordpress-tests-lib/wp-tests-config.php:27`)
defines `WP_DEBUG` as `true` before any test class loads, and PHP does not
allow redefining an already-defined constant (no `runkit` extension is
available in this harness). The trait was not restructured to expose the
fallback logic as a separately-callable method — doing so would deviate from
the exact `get()` shape prescribed by the task. `ArrayRegistryTest` therefore:

- executes and asserts the throwing branch (`test_unknown_key_throws_under_wp_debug`), which is the branch the harness naturally exercises;
- carries a code comment block immediately after that test documenting the non-throwing branch's exact logic (`error_log(...)` then `return $key;`) and why it cannot be executed in this harness, explicitly per the task's "document the branch... do not fake coverage" instruction.

I did not fabricate a passing assertion against the non-throwing path.

## Deviations

None. The trait implementation, its file header, the test namespace, and the
fixture shapes all follow the task's prescription exactly. The only
interpretive call was the unknown-key-when-`WP_DEBUG`-false branch, which the
task itself anticipated as "the harder branch to reach" and explicitly
permitted documenting by inspection — see above.

## Coordination notes

None. This task touches no sibling task's deliverable; `DocsLinks.php`,
`Strings.php`, and all call sites were left untouched per the task's
boundaries. Phases 3–5 will each `use SEK\Core\Support\ArrayRegistry;` against
the contract shipped here, but no code in those phases exists yet to
coordinate with.

## Verification performed

- `rg -n 'static \$' packages/sek-core/src/Support/ArrayRegistry.php` → no matches (exit 1), confirming no memoization static crept in.
- Brought up the premium Docker site (`make up`, default `SITE=premium`) and ran the canonical validation gate `make test` (`.context/praxis/config/commands.json` → `php-test`), which runs both the free-plugin suite and the premium-plugin suite unconditionally per the `premium-suite-default-test` lesson shape:
  - Free-plugin suite: **600 tests, 1911 assertions, 1 skipped, 0 failures** (the skip is a pre-existing test unrelated to this change — confirmed no other files were modified via `git status --short`, which showed only the two new `Support/` directories).
  - Premium-plugin suite: **281 tests, 1382 assertions, 0 failures**.
- Ran `vendor/bin/phpunit --filter ArrayRegistryTest --testdox` in isolation: all 6 new tests passed (constant entry, single-arg closure, multi-arg closure, count-driven singular, count-driven plural, unknown-key-throws).
- Confirmed live (via `docker compose exec`) that `wp-tests-config.php:27` defines `WP_DEBUG` as `true`, grounding the "covered by inspection" claim above rather than asserting it from memory.
- Tore the Docker site back down (`make down`) after validation to leave the environment as found.

## Lessons applied

- `handoff-runtime-read` (implicit via the task's Runtime-read list): all four canonical files were read live at generation time rather than assumed from the task prompt's paraphrase, catching the exact no-`declare(strict_types=1)` test-file convention and the `SEK\Tests\` → `tests/` PSR-4 mapping.
- `test-failures-never-out-of-scope`: ran the full canonical `make test` gate (both suites) rather than only the new test file, confirming zero regressions before treating the task as done.
- `premium-suite-default-test`: ran `make test` unconditionally (both free and premium suites), not a scoped/filtered run alone, as the actual pass/fail gate.
- `enumerate-then-reconcile-for-completeness-contracts` (spirit, not literal application): the "do not fake coverage" instruction for the WP_DEBUG-false branch was honored by explicitly stating the branch is inspection-only rather than asserting a boilerplate "all checks pass."
