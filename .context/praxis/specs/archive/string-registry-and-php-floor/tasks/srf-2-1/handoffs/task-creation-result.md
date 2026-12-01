# Task Creation Result — srf-2-1

## Task overview

srf-2-1 is the first implementation task of Phase 2 (i18n safety-net + getter scaffolding). It builds the shared `SEK\Core\Support\ArrayRegistry` trait — one variadic strict getter (`get(string $key, ...$args): string`) over an abstract `entries()` supplier — plus a unit test. In context, this trait is the single retrieval contract that all three registry reshapes (`DocsLinks` in Phase 3, free `Strings` in Phase 4, pro `Strings` in Phase 5) will `use`, so its correctness is load-bearing for the whole spec. It builds nothing that Phase 1 produced; its only dependency is that `srf-1-review` gated Phase 1.

## Template catalogue patterns referenced

The generator draws from `generator/general.md` — the correct backbone for a net-new PHP utility that is neither React, nor a migration, nor a refactor with old-approach removal. Applied its Mode-B shape (empty `context[]` + an annotated runtime-read list) because the four files the generator must mirror (`ExtensionRegistry.php` for style, the two `composer.json` files for PSR-4 roots, `DocsLinksTest.php` for the test convention) are canonical, versioned, and stable — a live read reflects reality and cannot go stale.

The evaluator adapts `evaluator/prompt.md`; the documentation step uses `documentation/standard.md`. No template combined or departed from.

## Validations rationale

`[php-test]`, confirmed present in `.context/praxis/config/commands.json` (`php-test` → `make test`). The evaluator is stripped to that one gate: `type-check`/`lint`/`build` are TypeScript checks and this task touches no `.ts`/`.tsx`, so they are marked `not-applicable`; there is no `browser` gate (no UI flow). `make test` is right because the new `ArrayRegistryTest` runs in the free suite (sek-core has no harness of its own — the trait's `src/` class is autoloadable from within the free plugin via the symlinked path repository), and `make test` runs both suites with the mandatory Docker preflight.

## Prompt design choices

The generator prompt is optimised for exact-contract precision on a small but foundational surface. It specifies `get()`'s behaviour step-by-step: `static::entries()` (late static binding, not `self::`), `array_key_exists` (not `isset`) for presence, the two-branch loud-on-missing (throw under `WP_DEBUG`, else `error_log` + return the key as a visible sentinel — never silent-empty, because 93 downstream call sites feed getter results into escaped echo), and closure-vs-constant resolution with `...$args` spread. It calls out the **no-memoization** rule twice, because a static cache is the one subtle correctness trap (locale-switch staleness). It pins the **style-parity split**: the trait follows sek-core's convention (`declare(strict_types=1)`, Allman braces, `SEK\Core\Support`), while the test follows the free-plugin convention (no strict_types, `SEK\Tests\Support`, `\WP_UnitTestCase`, `assertSame` expected-first) — a divergence the file-state briefing surfaced and the prompt makes explicit so the generator does not carbon-copy one convention onto both files. It directs the test to define a fixture class that `use`s the trait and to cover constant / single-arg / multi-arg / count-branch / unknown-key-throws, and to honestly document (not fake) the unknown-key-sentinel branch that the `WP_DEBUG`-true test bootstrap cannot naturally reach.

Context files: none staged (empty `context[]`); the runtime-read list names the four canonical files, each read live.

## Concerns and risks

Low-to-moderate. The main authoring judgement was the test's coverage of the `WP_DEBUG`-false sentinel branch: the WP test harness defines `WP_DEBUG` true, so the non-throwing path is hard to exercise without redefining a constant. The prompt instructs honest by-inspection documentation rather than a hollow assertion, and the evaluator is told to accept an honestly-documented by-inspection note but flag any faked coverage. Second, `mixed ...$args` requires PHP 8.0+ (`mixed` type) — the plugins declare PHP 8.2 (Phase 1) and composer pins `>=8.2`, so this is safe. No predecessor deviations bear on this task (Phase 1 was headers/readme only).

## Post-review revision (create-next-tasks phase review, Medium finding)

The phase review flagged that the evaluator's original "confirm its test methods appear in the run" was not a checkable signal — PHPUnit's default dot-progress never names classes/methods, and the aggregate `OK (N tests)` line can stay green off the pre-existing tests even if the brand-new `tests/Support/ArrayRegistryTest.php` silently failed to autoload. Since this is the highest-risk discovery case (new file in a new subdir), the evaluator's "Run make test" section now carries an explicit **named test-discovery verification** step: a targeted `--testdox`/`--list-tests` invocation for `ArrayRegistryTest` in the same php-cli container, with a sandbox-denied fallback (testsuite-path confirmation + autoload-error grep). This mirrors the base `evaluator/prompt.md`'s "PHPUnit Dot-Progress vs Named-Test Verification" discipline, which the initial adaptation had not carried in. The same strengthening was mirrored into `srf-2-review/review/prompt.md`'s Validation line.
